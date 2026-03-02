const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Service = sequelize.define('Service', {
    service_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    service_name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    base_price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    is_commissionable: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
    },
    commission_rate: {
        type: DataTypes.DECIMAL(5, 2),
        defaultValue: 0,
    },
    status: {
        type: DataTypes.ENUM('active', 'inactive'),
        defaultValue: 'active',
    },
}, {
    tableName: 'services',
    timestamps: true,
});

module.exports = Service;
