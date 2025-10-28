const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Report = sequelize.define('Report', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('draft', 'pending', 'completed'),
        defaultValue: 'draft',
        allowNull: false
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: 'User ID from Laravel'
    },
    userName: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    userEmail: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    data: {
        type: DataTypes.JSONB, // JSONB cho PostgreSQL (hiệu suất tốt hơn JSON)
        allowNull: true,
        defaultValue: {}
    },
    attachments: {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: []
    },
    priority: {
        type: DataTypes.ENUM('low', 'medium', 'high'),
        defaultValue: 'medium'
    },
    dueDate: {
        type: DataTypes.DATE,
        allowNull: true
    }
}, {
    tableName: 'reports',
    timestamps: true, // Tự động tạo createdAt và updatedAt
    underscored: true, // Dùng snake_case cho column names
    indexes: [
        {
            fields: ['user_id']
        },
        {
            fields: ['status']
        },
        {
            fields: ['created_at']
        }
    ]
});

module.exports = Report;