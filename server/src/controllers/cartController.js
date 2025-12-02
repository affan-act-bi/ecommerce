const { Cart, CartItem, Product, ProductImage } = require('../models');

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
exports.getCart = async (req, res, next) => {
    try {
        let cart = await Cart.findOne({
            where: { user_id: req.user.id },
            include: [
                {
                    model: CartItem,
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

        if (!cart) {
            cart = await Cart.create({ user_id: req.user.id });
        }

        // Calculate totals
        const subtotal = cart.items.reduce((sum, item) => {
            return sum + (parseFloat(item.product.price) * item.quantity);
        }, 0);

        res.json({
            success: true,
            data: {
                cart,
                summary: {
                    subtotal: subtotal.toFixed(2),
                    items_count: cart.items.length
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Add item to cart
// @route   POST /api/cart/items
// @access  Private
exports.addToCart = async (req, res, next) => {
    try {
        const { product_id, quantity = 1 } = req.body;

        // Check if product exists
        const product = await Product.findByPk(product_id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Check stock
        if (product.stock_quantity < quantity) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient stock'
            });
        }

        // Get or create cart
        let cart = await Cart.findOne({ where: { user_id: req.user.id } });
        if (!cart) {
            cart = await Cart.create({ user_id: req.user.id });
        }

        // Check if item already in cart
        let cartItem = await CartItem.findOne({
            where: {
                cart_id: cart.id,
                product_id
            }
        });

        if (cartItem) {
            // Update quantity
            const newQuantity = cartItem.quantity + quantity;
            if (product.stock_quantity < newQuantity) {
                return res.status(400).json({
                    success: false,
                    message: 'Insufficient stock'
                });
            }
            await cartItem.update({ quantity: newQuantity });
        } else {
            // Create new cart item
            cartItem = await CartItem.create({
                cart_id: cart.id,
                product_id,
                quantity
            });
        }

        res.status(201).json({
            success: true,
            message: 'Item added to cart',
            data: cartItem
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/items/:id
// @access  Private
exports.updateCartItem = async (req, res, next) => {
    try {
        const { quantity } = req.body;

        const cartItem = await CartItem.findByPk(req.params.id, {
            include: [
                {
                    model: Cart,
                    as: 'cart',
                    where: { user_id: req.user.id }
                },
                {
                    model: Product,
                    as: 'product'
                }
            ]
        });

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: 'Cart item not found'
            });
        }

        // Check stock
        if (cartItem.product.stock_quantity < quantity) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient stock'
            });
        }

        await cartItem.update({ quantity });

        res.json({
            success: true,
            message: 'Cart item updated',
            data: cartItem
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/items/:id
// @access  Private
exports.removeFromCart = async (req, res, next) => {
    try {
        const cartItem = await CartItem.findByPk(req.params.id, {
            include: [
                {
                    model: Cart,
                    as: 'cart',
                    where: { user_id: req.user.id }
                }
            ]
        });

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: 'Cart item not found'
            });
        }

        await cartItem.destroy();

        res.json({
            success: true,
            message: 'Item removed from cart'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
exports.clearCart = async (req, res, next) => {
    try {
        const cart = await Cart.findOne({ where: { user_id: req.user.id } });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found'
            });
        }

        await CartItem.destroy({ where: { cart_id: cart.id } });

        res.json({
            success: true,
            message: 'Cart cleared'
        });
    } catch (error) {
        next(error);
    }
};
