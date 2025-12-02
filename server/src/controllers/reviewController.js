const {
  Review,
  Product,
  ProductImage,
  User,
  Order,
  OrderItem,
} = require("../models");
const { Op, sequelize } = require("sequelize");

// @desc    Get product reviews
// @route   GET /api/reviews/product/:productId
// @access  Public
exports.getProductReviews = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      rating,
      sort = "created_at",
      order = "DESC",
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {
      product_id: req.params.productId,
      is_approved: true,
    };

    // Filter by rating
    if (rating) {
      where.rating = rating;
    }

    const { count, rows: reviews } = await Review.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "first_name", "last_name"],
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sort, order]],
      distinct: true,
    });

    // Get rating statistics
    const ratingStats = await Review.findAll({
      where: {
        product_id: req.params.productId,
        is_approved: true,
      },
      attributes: [
        "rating",
        [sequelize.fn("COUNT", sequelize.col("rating")), "count"],
      ],
      group: ["rating"],
      order: [["rating", "DESC"]],
    });

    // Calculate average rating
    const avgRating = await Review.findOne({
      where: {
        product_id: req.params.productId,
        is_approved: true,
      },
      attributes: [
        [sequelize.fn("AVG", sequelize.col("rating")), "average"],
        [sequelize.fn("COUNT", sequelize.col("id")), "total"],
      ],
    });

    res.json({
      success: true,
      data: {
        reviews,
        statistics: {
          average_rating: parseFloat(
            avgRating?.dataValues?.average || 0,
          ).toFixed(1),
          total_reviews: parseInt(avgRating?.dataValues?.total || 0),
          rating_breakdown: ratingStats,
        },
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit),
          limit: parseInt(limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product review
// @route   POST /api/reviews
// @access  Private
exports.createReview = async (req, res, next) => {
  try {
    const { product_id, rating, comment, title } = req.body;

    // Check if product exists
    const product = await Product.findByPk(product_id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Check if user already reviewed this product
    const existingReview = await Review.findOne({
      where: {
        user_id: req.user.id,
        product_id,
      },
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this product",
      });
    }

    // Check if user has purchased this product (verified purchase)
    const hasPurchased = await OrderItem.findOne({
      include: [
        {
          model: Order,
          as: "order",
          where: {
            user_id: req.user.id,
            status: "delivered",
          },
        },
      ],
      where: {
        product_id,
      },
    });

    const reviewData = {
      user_id: req.user.id,
      product_id,
      rating,
      comment,
      title,
      is_verified_purchase: !!hasPurchased,
      is_approved: true, // Auto-approve for now, can be changed to false for manual approval
    };

    const review = await Review.create(reviewData);

    // Update product rating
    await updateProductRating(product_id);

    const reviewWithUser = await Review.findByPk(review.id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "first_name", "last_name"],
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: "Review created successfully",
      data: reviewWithUser,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user's review
// @route   PUT /api/reviews/:id
// @access  Private
exports.updateReview = async (req, res, next) => {
  try {
    const review = await Review.findOne({
      where: {
        id: req.params.id,
        user_id: req.user.id,
      },
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found or unauthorized",
      });
    }

    const { rating, comment, title } = req.body;

    await review.update({
      rating,
      comment,
      title,
      is_approved: true, // Reset approval status if needed
    });

    // Update product rating
    await updateProductRating(review.product_id);

    const updatedReview = await Review.findByPk(review.id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "first_name", "last_name"],
        },
      ],
    });

    res.json({
      success: true,
      message: "Review updated successfully",
      data: updatedReview,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user's review
// @route   DELETE /api/reviews/:id
// @access  Private
exports.deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findOne({
      where: {
        id: req.params.id,
        user_id: req.user.id,
      },
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found or unauthorized",
      });
    }

    const productId = review.product_id;
    await review.destroy();

    // Update product rating
    await updateProductRating(productId);

    res.json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's reviews
// @route   GET /api/reviews/my-reviews
// @access  Private
exports.getMyReviews = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      sort = "created_at",
      order = "DESC",
    } = req.query;

    const offset = (page - 1) * limit;

    const { count, rows: reviews } = await Review.findAndCountAll({
      where: { user_id: req.user.id },
      include: [
        {
          model: Product,
          as: "product",
          attributes: ["id", "name", "slug", "price"],
          include: [
            {
              model: ProductImage,
              as: "images",
              where: { is_primary: true },
              required: false,
              attributes: ["image_url"],
            },
          ],
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sort, order]],
      distinct: true,
    });

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit),
          limit: parseInt(limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// Admin Routes

// @desc    Get all reviews (Admin)
// @route   GET /api/reviews/admin/all
// @access  Private/Admin
exports.getAllReviews = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      is_approved,
      rating,
      product_id,
      sort = "created_at",
      order = "DESC",
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    // Filters
    if (is_approved !== undefined) where.is_approved = is_approved === "true";
    if (rating) where.rating = rating;
    if (product_id) where.product_id = product_id;

    const { count, rows: reviews } = await Review.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "first_name", "last_name", "email"],
        },
        {
          model: Product,
          as: "product",
          attributes: ["id", "name", "slug"],
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sort, order]],
      distinct: true,
    });

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit),
          limit: parseInt(limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve/reject review (Admin)
// @route   PUT /api/reviews/admin/:id/approval
// @access  Private/Admin
exports.updateReviewApproval = async (req, res, next) => {
  try {
    const { is_approved, admin_notes } = req.body;

    const review = await Review.findByPk(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    await review.update({
      is_approved,
      admin_notes,
      approved_by: req.user.id,
      approved_at: is_approved ? new Date() : null,
    });

    // Update product rating if approved
    if (is_approved) {
      await updateProductRating(review.product_id);
    }

    res.json({
      success: true,
      message: `Review ${is_approved ? "approved" : "rejected"} successfully`,
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete review (Admin)
// @route   DELETE /api/reviews/admin/:id
// @access  Private/Admin
exports.deleteReviewAdmin = async (req, res, next) => {
  try {
    const review = await Review.findByPk(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    const productId = review.product_id;
    await review.destroy();

    // Update product rating
    await updateProductRating(productId);

    res.json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get review analytics (Admin)
// @route   GET /api/reviews/admin/analytics
// @access  Private/Admin
exports.getReviewAnalytics = async (req, res, next) => {
  try {
    const { start_date, end_date } = req.query;

    const dateFilter = {};
    if (start_date || end_date) {
      dateFilter.created_at = {};
      if (start_date) dateFilter.created_at[Op.gte] = new Date(start_date);
      if (end_date) dateFilter.created_at[Op.lte] = new Date(end_date);
    }

    // Total reviews
    const totalReviews = await Review.count({ where: dateFilter });

    // Reviews by rating
    const reviewsByRating = await Review.findAll({
      where: dateFilter,
      attributes: [
        "rating",
        [sequelize.fn("COUNT", sequelize.col("id")), "count"],
      ],
      group: ["rating"],
      order: [["rating", "DESC"]],
    });

    // Average rating
    const avgRating = await Review.findOne({
      where: dateFilter,
      attributes: [[sequelize.fn("AVG", sequelize.col("rating")), "average"]],
    });

    // Approval status breakdown
    const approvalStats = await Review.findAll({
      where: dateFilter,
      attributes: [
        "is_approved",
        [sequelize.fn("COUNT", sequelize.col("id")), "count"],
      ],
      group: ["is_approved"],
    });

    // Most reviewed products
    const mostReviewedProducts = await Review.findAll({
      where: dateFilter,
      include: [
        {
          model: Product,
          as: "product",
          attributes: ["id", "name", "slug"],
        },
      ],
      attributes: [
        "product_id",
        [sequelize.fn("COUNT", sequelize.col("Review.id")), "review_count"],
        [sequelize.fn("AVG", sequelize.col("rating")), "avg_rating"],
      ],
      group: ["product_id", "product.id"],
      order: [[sequelize.fn("COUNT", sequelize.col("Review.id")), "DESC"]],
      limit: 10,
    });

    res.json({
      success: true,
      data: {
        total_reviews: totalReviews,
        average_rating: parseFloat(avgRating?.dataValues?.average || 0).toFixed(
          1,
        ),
        reviews_by_rating: reviewsByRating,
        approval_stats: approvalStats,
        most_reviewed_products: mostReviewedProducts,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Helper function to update product rating
const updateProductRating = async (productId) => {
  try {
    const result = await Review.findOne({
      where: {
        product_id: productId,
        is_approved: true,
      },
      attributes: [
        [sequelize.fn("AVG", sequelize.col("rating")), "average"],
        [sequelize.fn("COUNT", sequelize.col("id")), "count"],
      ],
    });

    if (result) {
      await Product.update(
        {
          average_rating: parseFloat(result.dataValues.average || 0).toFixed(1),
          review_count: parseInt(result.dataValues.count || 0),
        },
        {
          where: { id: productId },
        },
      );
    }
  } catch (error) {
    console.error("Error updating product rating:", error);
  }
};
