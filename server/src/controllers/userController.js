const { User, Order, Review, Cart } = require("../models");
const { Op, sequelize } = require("sequelize");

// @desc    Get all users (Admin)
// @route   GET /api/users
// @access  Private/Admin
exports.getUsers = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      role,
      is_active,
      search,
      sort = "created_at",
      order = "DESC",
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    // Filters
    if (role) where.role = role;
    if (is_active !== undefined) where.is_active = is_active === "true";

    // Search filter
    if (search) {
      where[Op.or] = [
        { first_name: { [Op.iLike]: `%${search}%` } },
        { last_name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { count, rows: users } = await User.findAndCountAll({
      where,
      attributes: { exclude: ["password"] },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sort, order]],
      distinct: true,
    });

    res.json({
      success: true,
      data: {
        users,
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

// @desc    Get single user (Admin)
// @route   GET /api/users/:id
// @access  Private/Admin
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ["password"] },
      include: [
        {
          model: Order,
          as: "orders",
          attributes: [
            "id",
            "order_number",
            "status",
            "total_amount",
            "created_at",
          ],
          limit: 5,
          order: [["created_at", "DESC"]],
        },
        {
          model: Review,
          as: "reviews",
          attributes: ["id", "rating", "comment", "product_id", "created_at"],
          limit: 5,
          order: [["created_at", "DESC"]],
        },
      ],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Get user statistics
    const orderCount = await Order.count({
      where: { user_id: user.id },
    });

    const reviewCount = await Review.count({
      where: { user_id: user.id },
    });

    const totalSpent = await Order.findOne({
      where: {
        user_id: user.id,
        payment_status: "paid",
      },
      attributes: [
        [sequelize.fn("SUM", sequelize.col("total_amount")), "total"],
      ],
    });

    res.json({
      success: true,
      data: {
        ...user.toJSON(),
        statistics: {
          total_orders: orderCount,
          total_reviews: reviewCount,
          total_spent: parseFloat(totalSpent?.dataValues?.total || 0).toFixed(
            2,
          ),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user (Admin)
// @route   PUT /api/users/:id
// @access  Private/Admin
exports.updateUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const {
      first_name,
      last_name,
      email,
      phone,
      role,
      is_active,
      is_email_verified,
    } = req.body;

    // Check if email is being changed and if it already exists
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "Email already exists",
        });
      }
    }

    const updateData = {};
    if (first_name !== undefined) updateData.first_name = first_name;
    if (last_name !== undefined) updateData.last_name = last_name;
    if (email !== undefined) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;
    if (role !== undefined) updateData.role = role;
    if (is_active !== undefined) updateData.is_active = is_active;
    if (is_email_verified !== undefined)
      updateData.is_email_verified = is_email_verified;

    await user.update(updateData);

    res.json({
      success: true,
      message: "User updated successfully",
      data: {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        role: user.role,
        is_active: user.is_active,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user (Admin)
// @route   DELETE /api/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Prevent deleting admin users
    if (user.role === "admin" && req.user.id !== user.id) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete admin users",
      });
    }

    // Check if user has orders
    const orderCount = await Order.count({
      where: { user_id: user.id },
    });

    if (orderCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete user with ${orderCount} orders. Consider deactivating instead.`,
      });
    }

    await user.destroy();

    res.json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Deactivate/Activate user (Admin)
// @route   PUT /api/users/:id/status
// @access  Private/Admin
exports.updateUserStatus = async (req, res, next) => {
  try {
    const { is_active } = req.body;

    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Prevent deactivating admin users
    if (user.role === "admin" && !is_active && req.user.id !== user.id) {
      return res.status(400).json({
        success: false,
        message: "Cannot deactivate admin users",
      });
    }

    await user.update({ is_active });

    res.json({
      success: true,
      message: `User ${is_active ? "activated" : "deactivated"} successfully`,
      data: {
        id: user.id,
        email: user.email,
        is_active: user.is_active,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user analytics (Admin)
// @route   GET /api/users/analytics
// @access  Private/Admin
exports.getUserAnalytics = async (req, res, next) => {
  try {
    const { start_date, end_date } = req.query;

    const dateFilter = {};
    if (start_date || end_date) {
      dateFilter.created_at = {};
      if (start_date) dateFilter.created_at[Op.gte] = new Date(start_date);
      if (end_date) dateFilter.created_at[Op.lte] = new Date(end_date);
    }

    // Total users
    const totalUsers = await User.count({ where: dateFilter });

    // Users by role
    const usersByRole = await User.findAll({
      where: dateFilter,
      attributes: [
        "role",
        [sequelize.fn("COUNT", sequelize.col("id")), "count"],
      ],
      group: ["role"],
    });

    // Active vs inactive users
    const usersByStatus = await User.findAll({
      where: dateFilter,
      attributes: [
        "is_active",
        [sequelize.fn("COUNT", sequelize.col("id")), "count"],
      ],
      group: ["is_active"],
    });

    // New user registrations over time (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const newUserTrend = await User.findAll({
      where: {
        created_at: {
          [Op.gte]: thirtyDaysAgo,
        },
      },
      attributes: [
        [sequelize.fn("DATE", sequelize.col("created_at")), "date"],
        [sequelize.fn("COUNT", sequelize.col("id")), "count"],
      ],
      group: [sequelize.fn("DATE", sequelize.col("created_at"))],
      order: [[sequelize.fn("DATE", sequelize.col("created_at")), "ASC"]],
    });

    // Top customers by spending
    const topCustomers = await User.findAll({
      include: [
        {
          model: Order,
          as: "orders",
          where: { payment_status: "paid" },
          attributes: [],
        },
      ],
      attributes: [
        "id",
        "first_name",
        "last_name",
        "email",
        [
          sequelize.fn("SUM", sequelize.col("orders.total_amount")),
          "total_spent",
        ],
        [sequelize.fn("COUNT", sequelize.col("orders.id")), "total_orders"],
      ],
      group: ["User.id"],
      order: [
        [sequelize.fn("SUM", sequelize.col("orders.total_amount")), "DESC"],
      ],
      limit: 10,
    });

    res.json({
      success: true,
      data: {
        total_users: totalUsers,
        users_by_role: usersByRole,
        users_by_status: usersByStatus,
        new_user_trend: newUserTrend,
        top_customers: topCustomers,
      },
    });
  } catch (error) {
    next(error);
  }
};

// User Profile Management (for authenticated users)

// @desc    Get current user profile
// @route   GET /api/users/profile
// @access  Private
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ["password"] },
    });

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);

    const {
      first_name,
      last_name,
      phone,
      date_of_birth,
      address,
      city,
      state,
      postal_code,
      country,
    } = req.body;

    const updateData = {};
    if (first_name !== undefined) updateData.first_name = first_name;
    if (last_name !== undefined) updateData.last_name = last_name;
    if (phone !== undefined) updateData.phone = phone;
    if (date_of_birth !== undefined) updateData.date_of_birth = date_of_birth;
    if (address !== undefined) updateData.address = address;
    if (city !== undefined) updateData.city = city;
    if (state !== undefined) updateData.state = state;
    if (postal_code !== undefined) updateData.postal_code = postal_code;
    if (country !== undefined) updateData.country = country;

    await user.update(updateData);

    res.json({
      success: true,
      message: "Profile updated successfully",
      data: {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        phone: user.phone,
        date_of_birth: user.date_of_birth,
        address: user.address,
        city: user.city,
        state: user.state,
        postal_code: user.postal_code,
        country: user.country,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change user password
// @route   PUT /api/users/change-password
// @access  Private
exports.changePassword = async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body;

    const user = await User.findByPk(req.user.id);

    // Check current password
    const isMatch = await user.comparePassword(current_password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    // Update password
    await user.update({ password: new_password });

    res.json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user account (self)
// @route   DELETE /api/users/profile
// @access  Private
exports.deleteProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);

    // Check if user has pending orders
    const pendingOrders = await Order.count({
      where: {
        user_id: user.id,
        status: { [Op.in]: ["pending", "confirmed", "processing", "shipped"] },
      },
    });

    if (pendingOrders > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete account with ${pendingOrders} pending orders. Please complete or cancel them first.`,
      });
    }

    await user.destroy();

    res.json({
      success: true,
      message: "Account deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
