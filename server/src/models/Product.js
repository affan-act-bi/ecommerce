const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Product = sequelize.define('Product', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    slug: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    sku: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    short_description: {
        type: DataTypes.STRING(500),
        allowNull: true
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: 0
        }
    },
    compare_price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        validate: {
            min: 0
        }
    },
    cost_price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        validate: {
            min: 0
        }
    },
    stock_quantity: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        validate: {
            min: 0
        }
    },
    low_stock_threshold: {
        type: DataTypes.INTEGER,
        defaultValue: 10
    },
    weight: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        comment: 'Weight in kg'
    },
    dimensions: {
        type: DataTypes.JSONB,
        allowNull: true,
        comment: 'JSON object with length, width, height in cm'
    },
    brand: {
        type: DataTypes.STRING,
        allowNull: true
    },
    model_number: {
        type: DataTypes.STRING,
        allowNull: true
    },
    warranty_period: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: 'e.g., "1 year", "2 years"'
    },
    specifications: {
        type: DataTypes.JSONB,
        allowNull: true,
        comment: 'Technical specifications as JSON'
    },
    features: {
        type: DataTypes.ARRAY(DataTypes.TEXT),
        allowNull: true,
        defaultValue: []
    },
    is_featured: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    published_at: {
        type: DataTypes.DATE,
        allowNull: true
    },
    category_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'categories',
            key: 'id'
        }
    },
    seller_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    view_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    rating_average: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 0,
        validate: {
            min: 0,
            max: 5
        }
    },
    review_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    }
}, {
    tableName: 'products',
    indexes: [
        { fields: ['slug'] },
        { fields: ['sku'] },
        { fields: ['category_id'] },
        { fields: ['is_active'] },
        { fields: ['is_featured'] },
        { fields: ['price'] }
    ]
});

module.exports = Product;
