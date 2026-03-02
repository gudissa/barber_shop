const express = require('express');
const router = express.Router();
const sequelize = require('../config/database');
const { Sale, SaleItem, Service, Employee } = require('../models');

// Create sale with items
router.post('/', async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { cashier_id, payment_method, items } = req.body;

        let total_amount = 0;
        let total_commission = 0;
        let total_shop_share = 0;

        // 1. Create Sale Header
        const sale = await Sale.create({
            cashier_id,
            payment_method,
        }, { transaction: t });

        // 2. Process items and calculate commissions
        const saleItemPromises = items.map(async (item) => {
            const service = await Service.findByPk(item.service_id);
            const employee = await Employee.findByPk(item.employee_id);

            if (!service || !employee) {
                throw new Error(`Service or Employee not found for item: ${JSON.stringify(item)}`);
            }

            const price = item.price || service.base_price;
            let commission_amount = 0;

            if (service.is_commissionable) {
                const rate = service.commission_rate || employee.default_commission_rate;
                commission_amount = (price * rate) / 100;
            }

            const shop_share_amount = price - commission_amount;

            total_amount += parseFloat(price);
            total_commission += parseFloat(commission_amount);
            total_shop_share += parseFloat(shop_share_amount);

            return SaleItem.create({
                sale_id: sale.sale_id,
                service_id: item.service_id,
                employee_id: item.employee_id,
                price,
                commission_amount,
                shop_share_amount,
            }, { transaction: t });
        });

        await Promise.all(saleItemPromises);

        // 3. Update Sale total amounts
        await sale.update({
            total_amount,
            total_commission,
            total_shop_share,
        }, { transaction: t });

        await t.commit();
        res.status(201).json(sale);
    } catch (error) {
        await t.rollback();
        res.status(400).json({ error: error.message });
    }
});

// Get all sales with items
router.get('/', async (req, res) => {
    try {
        const sales = await Sale.findAll({
            include: [
                { model: SaleItem, as: 'items', include: [Service, { model: Employee, as: 'employee' }] },
                { model: Employee, as: 'cashier', attributes: ['full_name'] }
            ],
            order: [['sale_datetime', 'DESC']]
        });
        res.json(sales);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get detailed work log for barbers
router.get('/work-log', async (req, res) => {
    try {
        const workLog = await SaleItem.findAll({
            include: [
                { model: Service, attributes: ['service_name', 'base_price'] },
                { model: Employee, as: 'employee', attributes: ['full_name', 'role_type'] },
                { model: Sale, attributes: ['sale_datetime', 'payment_method'] }
            ],
            order: [[{ model: Sale }, 'sale_datetime', 'DESC']]
        });
        res.json(workLog);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});



module.exports = router;
