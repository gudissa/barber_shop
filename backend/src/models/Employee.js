const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Employee = sequelize.define('Employee', {
    employee_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    full_name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    phone: {
        type: DataTypes.STRING,
    },
    default_commission_rate: {
        type: DataTypes.DECIMAL(5, 2),
        defaultValue: 0,
    },
    role_type: {
        type: DataTypes.ENUM('barber', 'cashier', 'admin'),
        defaultValue: 'barber',
    },
    username: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: true,
    },
    password: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    hire_date: {
        type: DataTypes.DATEONLY,
    },
    status: {
        type: DataTypes.ENUM('active', 'inactive'),
        defaultValue: 'active',
    },
}, {
    tableName: 'employees',
    timestamps: true,
});

module.exports = Employee;
