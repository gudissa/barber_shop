const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Sale = sequelize.define('Sale', {
    sale_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    sale_datetime: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
    },
    cashier_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    payment_method: {
        type: DataTypes.ENUM('cash', 'card', 'transfer'),
        defaultValue: 'cash',
    },
    total_amount: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0,
    },
    total_commission: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0,
    },
    total_shop_share: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0,
    },
}, {
    tableName: 'sales',
    timestamps: true,
});

module.exports = Sale;
