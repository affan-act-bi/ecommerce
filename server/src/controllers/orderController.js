const { Order, OrderItem, Product, ProductImage, User, Cart, CartItem } = require('../models');
const { Op } = require('sequelize');
const { sequelize } = require('../config/database');

// @desc    Create order from cart
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res, next) => {
    const transaction = await sequelize.transaction();

    try {
        const {
            shipping_address,
            billing_address,
            payment_method,
            shipping_method = 'standard',
            notes
        } = req.body;

        // Get user's cart with items
        const cart = await Cart.findOne({
            where: { user_id: req.user.id },
            include: [
                {
                    model: CartItem,
                    as: 'items',
                    include: [
                        {
                            model: Product,
                            as: 'product'
                        }
                    ]
                }
            ],
            transaction
        });

        if (!cart || cart.items.length === 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Cart is empty'
            });
        }

        // Validate stock availability
        for (const item of cart.items) {
            if (item.product.stock_quantity < item.quantity) {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${item.product.name}`
                });
            }
        }

        // Calculate totals
        let subtotal = 0;
        for (const item of cart.items) {
            subtotal += parseFloat(item.product.price) * item.quantity;
        }

        const tax_rate = 0.08; // 8% tax
        const tax_amount = subtotal * tax_rate;
        const shipping_cost = shipping_method === 'express' ? 15.99 : 5.99;
        const total_amount = subtotal + tax_amount + shipping_cost;

        // Generate order number
        const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        // Create order
        const order = await Order.create({
            user_id: req.user.id,
            order_number: orderNumber,
            status: 'pending',
            subtotal: subtotal.toFixed(2),
            tax_amount: tax_amount.toFixed(2),
            shipping_cost: shipping_cost.toFixed(2),
            total_amount: total_amount.toFixed(2),
            shipping_address: JSON.stringify(shipping_address),
            billing_address: JSON.stringify(billing_address),
            payment_method,
            payment_status: 'pending',
            shipping_method,
            notes
        }, { transaction });

        // Create order items and update stock
        const orderItems = [];
        for (const item of cart.items) {
            const orderItem = await OrderItem.create({
                order_id: order.id,
                product_id: item.product_id,
                quantity: item.quantity,
                unit_price: item.product.price,
                total_price: (parseFloat(item.product.price) * item.quantity).toFixed(2)
            }, { transaction });

            orderItems.push(orderItem);

            // Update product stock
            await item.product.update({
                stock_quantity: item.product.stock_quantity - item.quantity
            }, { transaction });
        }

        // Clear cart
        await CartItem.destroy({
            where: { cart_id: cart.id },
            transaction
        });

        await transaction.commit();

        res.status(201).json({
            success: true,
            message: 'Order created successfully',
            data: {
                order,
                order_items: orderItems
            }
        });
    } catch (error) {
        await transaction.rollback();
        next(error);
    }
};

// @desc    Get user orders
// @route   GET /api/orders
// @access  Private
exports.getMyOrders = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            status,
            sort = 'created_at',
            order = 'DESC'
        } = req.query;

        const offset = (page - 1) * limit;
        const where = { user_id: req.user.id };

        if (status) {
            where.status = status;
        }

        const { count, rows: orders } = await Order.findAndCountAll({
            where,
            include: [
                {
                    model: OrderItem,
                    as: 'items',
                    include: [
                        {
                            model: Product,
                            as: 'product',
                            include: [
                                {
                                    model: ProductImage,
                                    as: 'images',
                                    where: { is_primary: true },
                                    required: false
                                }
                            ]
                        }
                    ]
                }
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [[sort, order]],
            distinct: true
        });

        res.json({
            success: true,
            data: {
                orders,
                pagination: {
                    total: count,
                    page: parseInt(page),
                    pages: Math.ceil(count / limit),
                    limit: parseInt(limit)
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res, next) => {
    try {
        const order = await Order.findOne({
            where: {
                id: req.params.id,
                user_id: req.user.id
            },
            include: [
                {
                    model: OrderItem,
                    as: 'items',
                    include: [
                        {
                            model: Product,
                            as: 'product',
                            include: [
                                {
                                    model: ProductImage,
                                    as: 'images',
                                    where: { is_primary: true },
                                    required: false
                                }
                            ]
                        }
                    ]
                }
            ]
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        res.json({
            success: true,
            data: order
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res, next) => {
    const transaction = await sequelize.transaction();

    try {
        const order = await Order.findOne({
            where: {
                id: req.params.id,
                user_id: req.user.id
            },
            include: [
                {
                    model: OrderItem,
                    as: 'items',
                    include: [
                        {
                            model: Product,
                            as: 'product'
                        }
                    ]
                }
            ],
            transaction
        });

        if (!order) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        if (!['pending', 'confirmed'].includes(order.status)) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Order cannot be cancelled'
            });
        }

        // Restore stock quantities
        for (const item of order.items) {
            await item.product.update({
                stock_quantity: item.product.stock_quantity + item.quantity
            }, { transaction });
        }

        // Update order status
        await order.update({
            status: 'cancelled',
            cancelled_at: new Date()
        }, { transaction });

        await transaction.commit();

        res.json({
            success: true,
            message: 'Order cancelled successfully',
            data: order
        });
    } catch (error) {
        await transaction.rollback();
        next(error);
    }
};

// Admin Routes

// @desc    Get all orders (Admin)
// @route   GET /api/orders/admin/all
// @access  Private/Admin
exports.getAllOrders = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 20,
            status,
            payment_status,
            user_id,
            start_date,
            end_date,
            sort = 'created_at',
            order = 'DESC'
        } = req.query;

        const offset = (page - 1) * limit;
        const where = {};

        // Filters
        if (status) where.status = status;
        if (payment_status) where.payment_status = payment_status;
        if (user_id) where.user_id = user_id;

        if (start_date || end_date) {
            where.created_at = {};
            if (start_date) where.created_at[Op.gte] = new Date(start_date);
            if (end_date) where.created_at[Op.lte] = new Date(end_date);
        }

        const { count, rows: orders } = await Order.findAndCountAll({
            where,
            include: [
                {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'first_name', 'last_name', 'email']
                },
                {
                    model: OrderItem,
                    as: 'items',
                    include: [
                        {
                            model: Product,
                            as: 'product',
                            attributes: ['id', 'name', 'sku']
                        }
                    ]
                }
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [[sort, order]],
            distinct: true
        });

        res.json({
            success: true,
            data: {
                orders,
                pagination: {
                    total: count,
                    page: parseInt(page),
                    pages: Math.ceil(count / limit),
                    limit: parseInt(limit)
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update order status (Admin)
// @route   PUT /api/orders/admin/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res, next) => {
    try {
        const { status, tracking_number, notes } = req.body;

        const order = await Order.findByPk(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const updateData = { status };

        if (tracking_number) updateData.tracking_number = tracking_number;
        if (notes) updateData.notes = notes;

        // Set shipped date when status changes to shipped
        if (status === 'shipped') {
            updateData.shipped_at = new Date();
        }

        // Set delivered date when status changes to delivered
        if (status === 'delivered') {
            updateData.delivered_at = new Date();
        }

        await order.update(updateData);

        res.json({
            success: true,
            message: 'Order status updated successfully',
            data: order
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update payment status (Admin)
// @route   PUT /api/orders/admin/:id/payment
// @access  Private/Admin
exports.updatePaymentStatus = async (req, res, next) => {
    try {
        const { payment_status, payment_id, payment_method } = req.body;

        const order = await Order.findByPk(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const updateData = { payment_status };

        if (payment_id) updateData.payment_id = payment_id;
        if (payment_method) updateData.payment_method = payment_method;

        // Set paid date when payment is confirmed
        if (payment_status === 'paid') {
            updateData.paid_at = new Date();
        }

        await order.update(updateData);

        res.json({
            success: true,
            message: 'Payment status updated successfully',
            data: order
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get order analytics (Admin)
// @route   GET /api/orders/admin/analytics
// @access  Private/Admin
exports.getOrderAnalytics = async (req, res, next) => {
    try {
        const { start_date, end_date } = req.query;

        const dateFilter = {};
        if (start_date || end_date) {
            dateFilter.created_at = {};
            if (start_date) dateFilter.created_at[Op.gte] = new Date(start_date);
            if (end_date) dateFilter.created_at[Op.lte] = new Date(end_date);
        }

        // Total orders and revenue
        const totalOrders = await Order.count({ where: dateFilter });

        const revenueResult = await Order.findAll({
            where: {
                ...dateFilter,
                payment_status: 'paid'
            },
            attributes: [
                [sequelize.fn('SUM', sequelize.col('total_amount')), 'total_revenue']
            ]
        });

        // Orders by status
        const ordersByStatus = await Order.findAll({
            where: dateFilter,
            attributes: [
                'status',
                [sequelize.fn('COUNT', sequelize.col('id')), 'count']
            ],
            group: ['status']
        });

        // Top selling products
        const topProducts = await OrderItem.findAll({
            include: [
                {
                    model: Order,
                    as: 'order',
                    where: dateFilter,
                    attributes: []
                },
                {
                    model: Product,
                    as: 'product',
                    attributes: ['id', 'name', 'sku']
                }
            ],
            attributes: [
                'product_id',
                [sequelize.fn('SUM', sequelize.col('quantity')), 'total_sold'],
                [sequelize.fn('SUM', sequelize.col('total_price')), 'total_revenue']
            ],
            group: ['product_id', 'product.id'],
            order: [[sequelize.fn('SUM', sequelize.col('quantity')), 'DESC']],
            limit: 10
        });

        res.json({
            success: true,
            data: {
                total_orders: totalOrders,
                total_revenue: revenueResult[0]?.dataValues?.total_revenue || 0,
                orders_by_status: ordersByStatus,
                top_products: topProducts
            }
        });
    } catch (error) {
        next(error);
    }
};
