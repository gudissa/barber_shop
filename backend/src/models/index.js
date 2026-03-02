const Employee = require('./Employee');
const Service = require('./Service');
const Sale = require('./Sale');
const SaleItem = require('./SaleItem');
const ExpenseCategory = require('./ExpenseCategory');
const Expense = require('./Expense');
const EmployeePayment = require('./EmployeePayment');

// Sale <-> SaleItem
Sale.hasMany(SaleItem, { foreignKey: 'sale_id', as: 'items' });
SaleItem.belongsTo(Sale, { foreignKey: 'sale_id' });

// Sale <-> Employee (Cashier)
Employee.hasMany(Sale, { foreignKey: 'cashier_id', as: 'sales_processed' });
Sale.belongsTo(Employee, { foreignKey: 'cashier_id', as: 'cashier' });

// SaleItem <-> Service
Service.hasMany(SaleItem, { foreignKey: 'service_id' });
SaleItem.belongsTo(Service, { foreignKey: 'service_id' });

// SaleItem <-> Employee (Barber)
Employee.hasMany(SaleItem, { foreignKey: 'employee_id', as: 'services_performed' });
SaleItem.belongsTo(Employee, { foreignKey: 'employee_id', as: 'employee' });

// ExpenseCategory <-> Expense
ExpenseCategory.hasMany(Expense, { foreignKey: 'category_id' });
Expense.belongsTo(ExpenseCategory, { foreignKey: 'category_id' });

// Expense <-> Employee (Creator)
Employee.hasMany(Expense, { foreignKey: 'created_by' });
Expense.belongsTo(Employee, { foreignKey: 'created_by', as: 'creator' });

// EmployeePayment <-> Employee
Employee.hasMany(EmployeePayment, { foreignKey: 'employee_id' });
EmployeePayment.belongsTo(Employee, { foreignKey: 'employee_id' });

module.exports = {
    Employee,
    Service,
    Sale,
    SaleItem,
    ExpenseCategory,
    Expense,
    EmployeePayment,
};
