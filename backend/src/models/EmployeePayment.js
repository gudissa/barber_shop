const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EmployeePayment = sequelize.define('EmployeePayment', {
    payment_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    employee_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    period_start: {
        type: DataTypes.DATEONLY,
        allowNull: false,
    },
    period_end: {
        type: DataTypes.DATEONLY,
        allowNull: false,
    },
    total_commission: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    payment_date: {
        type: DataTypes.DATEONLY,
        defaultValue: DataTypes.NOW,
    },
    payment_status: {
        type: DataTypes.ENUM('pending', 'paid'),
        defaultValue: 'pending',
    },
    notes: {
        type: DataTypes.TEXT,
    },
}, {
    tableName: 'employee_payments',
    timestamps: true,
});

module.exports = EmployeePayment;
