const { Product, ProductImage, ProductVideo, Category, Review, User } = require('../models');
const { Op } = require('sequelize');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 20,
            category,
            brand,
            minPrice,
            maxPrice,
            search,
            sort = 'createdAt',
            order = 'DESC',
            featured
        } = req.query;

        const offset = (page - 1) * limit;
        const where = { is_active: true };

        // Filters
        if (category) where.category_id = category;
        if (brand) where.brand = brand;
        if (featured) where.is_featured = true;
        if (minPrice || maxPrice) {
            where.price = {};
            if (minPrice) where.price[Op.gte] = minPrice;
            if (maxPrice) where.price[Op.lte] = maxPrice;
        }
        if (search) {
            where[Op.or] = [
                { name: { [Op.iLike]: `%${search}%` } },
                { description: { [Op.iLike]: `%${search}%` } },
                { brand: { [Op.iLike]: `%${search}%` } }
            ];
        }

        const { count, rows: products } = await Product.findAndCountAll({
            where,
            include: [
                {
                    model: ProductImage,
                    as: 'images',
                    where: { is_primary: true },
                    required: false
                },
                {
                    model: Category,
                    as: 'category',
                    attributes: ['id', 'name', 'slug']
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
                products,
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

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = async (req, res, next) => {
    try {
        const product = await Product.findByPk(req.params.id, {
            include: [
                {
                    model: ProductImage,
                    as: 'images',
                    order: [['display_order', 'ASC']]
                },
                {
                    model: ProductVideo,
                    as: 'videos',
                    order: [['display_order', 'ASC']]
                },
                {
                    model: Category,
                    as: 'category',
                    attributes: ['id', 'name', 'slug']
                },
                {
                    model: Review,
                    as: 'reviews',
                    where: { is_approved: true },
                    required: false,
                    include: [
                        {
                            model: User,
                            as: 'user',
                            attributes: ['id', 'first_name', 'last_name']
                        }
                    ],
                    limit: 10,
                    order: [['created_at', 'DESC']]
                }
            ]
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Increment view count
        await product.increment('view_count');

        res.json({
            success: true,
            data: product
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private/Admin/Seller
exports.createProduct = async (req, res, next) => {
    try {
        const productData = {
            ...req.body,
            seller_id: req.user.id
        };

        const product = await Product.create(productData);

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin/Seller
exports.updateProduct = async (req, res, next) => {
    try {
        const product = await Product.findByPk(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Check ownership (unless admin)
        if (req.user.role !== 'admin' && product.seller_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this product'
            });
        }

        await product.update(req.body);

        res.json({
            success: true,
            message: 'Product updated successfully',
            data: product
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin/Seller
exports.deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findByPk(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Check ownership (unless admin)
        if (req.user.role !== 'admin' && product.seller_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this product'
            });
        }

        await product.destroy();

        res.json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Upload product images
// @route   POST /api/products/:id/images
// @access  Private/Admin/Seller
exports.uploadProductImages = async (req, res, next) => {
    try {
        const product = await Product.findByPk(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Check ownership
        if (req.user.role !== 'admin' && product.seller_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to upload images for this product'
            });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please upload at least one image'
            });
        }

        const images = await Promise.all(
            req.files.map((file, index) =>
                ProductImage.create({
                    product_id: product.id,
                    image_url: `/uploads/images/${file.filename}`,
                    display_order: index,
                    is_primary: index === 0,
                    file_size: file.size,
                    mime_type: file.mimetype
                })
            )
        );

        res.status(201).json({
            success: true,
            message: 'Images uploaded successfully',
            data: images
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Upload product video
// @route   POST /api/products/:id/videos
// @access  Private/Admin/Seller
exports.uploadProductVideo = async (req, res, next) => {
    try {
        const product = await Product.findByPk(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Check ownership
        if (req.user.role !== 'admin' && product.seller_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to upload videos for this product'
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please upload a video'
            });
        }

        const video = await ProductVideo.create({
            product_id: product.id,
            video_url: `/uploads/videos/${req.file.filename}`,
            video_type: 'upload',
            file_size: req.file.size,
            mime_type: req.file.mimetype
        });

        res.status(201).json({
            success: true,
            message: 'Video uploaded successfully',
            data: video
        });
    } catch (error) {
        next(error);
    }
};
