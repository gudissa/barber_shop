const sequelize = require('./src/config/database');
const { Employee, Service, ExpenseCategory } = require('./src/models');
const bcrypt = require('bcryptjs');

async function seed() {
    try {
        await sequelize.sync({ force: true });
        console.log('Database synced for seeding.');

        const adminPassword = await bcrypt.hash('admin', 10);
        const cashierPassword = await bcrypt.hash('cashier', 10);

        // 1. Employees
        await Employee.bulkCreate([
            {
                full_name: 'Admin Manager',
                role_type: 'admin',
                username: 'admin',
                password: adminPassword,
                default_commission_rate: 0,
                status: 'active'
            },
            {
                full_name: 'Sarah Cashier',
                role_type: 'cashier',
                username: 'cashier',
                password: cashierPassword,
                default_commission_rate: 0,
                status: 'active'
            },
            { full_name: 'Master Barber Joe', role_type: 'barber', default_commission_rate: 40, status: 'active' },
            { full_name: 'Barber Mike', role_type: 'barber', default_commission_rate: 35, status: 'active' },
        ]);

        // 2. Services
        await Service.bulkCreate([
            { service_name: 'Classic Haircut', base_price: 25.0, is_commissionable: true, commission_rate: null },
            { service_name: 'Luxury Beard Trim', base_price: 20.0, is_commissionable: true, commission_rate: null },
            { service_name: 'Shape up & Taper', base_price: 15.0, is_commissionable: true, commission_rate: null },
            { service_name: 'Aftershave Balm', base_price: 5.0, is_commissionable: false, commission_rate: 0 },
        ]);

        // 3. Expense Categories
        await ExpenseCategory.bulkCreate([
            { category_name: 'Rent & Utilities' },
            { category_name: 'Supplies & Cosmetics' },
            { category_name: 'Marketing' },
            { category_name: 'Miscellaneous' },
        ]);

        console.log('Seeding completed successfully with authentication data!');
        process.exit(0);
    } catch (err) {
        console.error('Error seeding database:', err);
        process.exit(1);
    }
}

seed();
