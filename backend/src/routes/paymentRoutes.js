const express = require('express');
const router = express.Router();
const { EmployeePayment, Employee, SaleItem } = require('../models');
const sequelize = require('../config/database');
const { Op } = require('sequelize');

// Create employee payment (Issue Payout)
router.post('/', async (req, res) => {
    try {
        const { employee_id, total_commission, period_start, period_end, notes } = req.body;

        const payment = await EmployeePayment.create({
            employee_id,
            total_commission,
            period_start,
            period_end,
            payment_date: new Date(),
            payment_status: 'paid',
            notes
        });

        res.status(201).json(payment);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get all payments
router.get('/', async (req, res) => {
    try {
        const payments = await EmployeePayment.findAll({
            include: [{ model: Employee, attributes: ['full_name', 'role_type'] }],
            order: [['payment_date', 'DESC']]
        });
        res.json(payments);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get pending commissions for all employees
router.get('/pending', async (req, res) => {
    try {
        // 1. Get total accrued commissions from SaleItems
        const accrued = await SaleItem.findAll({
            attributes: [
                'employee_id',
                [sequelize.fn('SUM', sequelize.col('commission_amount')), 'total_accrued']
            ],
            group: ['employee_id'],
            include: [{ model: Employee, as: 'employee', attributes: ['full_name', 'default_commission_rate'] }]
        });

        // 2. Get total already paid commissions from EmployeePayments
        const paid = await EmployeePayment.findAll({
            attributes: [
                'employee_id',
                [sequelize.fn('SUM', sequelize.col('total_commission')), 'total_paid']
            ],
            group: ['employee_id']
        });

        // 3. Calculate net pending per employee
        const paidMap = paid.reduce((map, p) => {
            map[p.employee_id] = parseFloat(p.get('total_paid') || 0);
            return map;
        }, {});

        const result = accrued.map(a => {
            const employeeId = a.employee_id;
            const accruedAmount = parseFloat(a.getDataValue('total_accrued') || 0);
            const paidAmount = paidMap[employeeId] || 0;
            const netPending = Math.max(0, accruedAmount - paidAmount);

            return {
                employee_id: employeeId,
                total_pending: netPending.toFixed(2),
                total_accrued: accruedAmount.toFixed(2),
                total_paid: paidAmount.toFixed(2),
                employee: a.employee ? a.employee.get({ plain: true }) : null
            };
        });



        // Only return employees with a positive net pending balance or who are barbers
        res.json(result.filter(r => r.total_pending > 0 || r.employee?.default_commission_rate > 0));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


module.exports = router;
