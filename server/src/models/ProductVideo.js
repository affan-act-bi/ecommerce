const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ProductVideo = sequelize.define('ProductVideo', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    product_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'products',
            key: 'id'
        },
        onDelete: 'CASCADE'
    },
    video_url: {
        type: DataTypes.STRING,
        allowNull: false
    },
    thumbnail_url: {
        type: DataTypes.STRING,
        allowNull: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: true
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    duration: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: 'Duration in seconds'
    },
    display_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    video_type: {
        type: DataTypes.ENUM('upload', 'youtube', 'vimeo', 'external'),
        defaultValue: 'upload'
    },
    file_size: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: 'File size in bytes'
    },
    mime_type: {
        type: DataTypes.STRING,
        allowNull: true
    }
}, {
    tableName: 'product_videos',
    indexes: [
        { fields: ['product_id'] }
    ]
});

module.exports = ProductVideo;
