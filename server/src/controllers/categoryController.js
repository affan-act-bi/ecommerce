const { Category, Product } = require('../models');
const { Op } = require('sequelize');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
exports.getCategories = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 50,
            parent_id,
            search,
            sort = 'name',
            order = 'ASC'
        } = req.query;

        const offset = (page - 1) * limit;
        const where = { is_active: true };

        // Filter by parent category
        if (parent_id) {
            where.parent_id = parent_id;
        } else if (parent_id === 'null') {
            where.parent_id = null; // Root categories only
        }

        // Search filter
        if (search) {
            where[Op.or] = [
                { name: { [Op.iLike]: `%${search}%` } },
                { description: { [Op.iLike]: `%${search}%` } }
            ];
        }

        const { count, rows: categories } = await Category.findAndCountAll({
            where,
            include: [
                {
                    model: Category,
                    as: 'children',
                    where: { is_active: true },
                    required: false,
                    attributes: ['id', 'name', 'slug', 'image_url']
                },
                {
                    model: Category,
                    as: 'parent',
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
                categories,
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

// @desc    Get category tree (hierarchical structure)
// @route   GET /api/categories/tree
// @access  Public
exports.getCategoryTree = async (req, res, next) => {
    try {
        const categories = await Category.findAll({
            where: { is_active: true, parent_id: null },
            include: [
                {
                    model: Category,
                    as: 'children',
                    where: { is_active: true },
                    required: false,
                    include: [
                        {
                            model: Category,
                            as: 'children',
                            where: { is_active: true },
                            required: false
                        }
                    ]
                }
            ],
            order: [
                ['display_order', 'ASC'],
                ['name', 'ASC'],
                [{ model: Category, as: 'children' }, 'display_order', 'ASC'],
                [{ model: Category, as: 'children' }, 'name', 'ASC']
            ]
        });

        res.json({
            success: true,
            data: categories
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single category
// @route   GET /api/categories/:id
// @access  Public
exports.getCategory = async (req, res, next) => {
    try {
        const category = await Category.findByPk(req.params.id, {
            include: [
                {
                    model: Category,
                    as: 'parent',
                    attributes: ['id', 'name', 'slug']
                },
                {
                    model: Category,
                    as: 'children',
                    where: { is_active: true },
                    required: false,
                    attributes: ['id', 'name', 'slug', 'image_url', 'product_count']
                }
            ]
        });

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        // Get product count for this category
        const productCount = await Product.count({
            where: {
                category_id: category.id,
                is_active: true
            }
        });

        res.json({
            success: true,
            data: {
                ...category.toJSON(),
                product_count: productCount
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create category
// @route   POST /api/categories
// @access  Private/Admin
exports.createCategory = async (req, res, next) => {
    try {
        const categoryData = {
            ...req.body,
            created_by: req.user.id
        };

        const category = await Category.create(categoryData);

        res.status(201).json({
            success: true,
            message: 'Category created successfully',
            data: category
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private/Admin
exports.updateCategory = async (req, res, next) => {
    try {
        const category = await Category.findByPk(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        // Prevent circular parent-child relationships
        if (req.body.parent_id) {
            const parentCategory = await Category.findByPk(req.body.parent_id);
            if (!parentCategory) {
                return res.status(400).json({
                    success: false,
                    message: 'Parent category not found'
                });
            }

            // Check if trying to set parent as its own child
            if (req.body.parent_id === category.id) {
                return res.status(400).json({
                    success: false,
                    message: 'Category cannot be its own parent'
                });
            }
        }

        const updatedData = {
            ...req.body,
            updated_by: req.user.id
        };

        await category.update(updatedData);

        res.json({
            success: true,
            message: 'Category updated successfully',
            data: category
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
exports.deleteCategory = async (req, res, next) => {
    try {
        const category = await Category.findByPk(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        // Check if category has products
        const productCount = await Product.count({
            where: { category_id: category.id }
        });

        if (productCount > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete category with ${productCount} products. Please reassign products first.`
            });
        }

        // Check if category has children
        const childrenCount = await Category.count({
            where: { parent_id: category.id }
        });

        if (childrenCount > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete category with ${childrenCount} subcategories. Please reassign or delete subcategories first.`
            });
        }

        await category.destroy();

        res.json({
            success: true,
            message: 'Category deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get products by category
// @route   GET /api/categories/:id/products
// @access  Public
exports.getCategoryProducts = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 20,
            sort = 'createdAt',
            order = 'DESC'
        } = req.query;

        const offset = (page - 1) * limit;

        const category = await Category.findByPk(req.params.id);
        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        const { count, rows: products } = await Product.findAndCountAll({
            where: {
                category_id: req.params.id,
                is_active: true
            },
            include: [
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
                category: {
                    id: category.id,
                    name: category.name,
                    slug: category.slug
                },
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
