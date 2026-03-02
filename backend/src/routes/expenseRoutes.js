const express = require('express');
const router = express.Router();
const { Expense, ExpenseCategory, Employee } = require('../models');

// Get all expenses
router.get('/', async (req, res) => {
    try {
        const expenses = await Expense.findAll({
            include: [ExpenseCategory, { model: Employee, as: 'creator', attributes: ['full_name'] }]
        });
        res.json(expenses);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add expense
router.post('/', async (req, res) => {
    try {
        const expense = await Expense.create(req.body);
        res.status(201).json(expense);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get categories
router.get('/categories', async (req, res) => {
    try {
        const categories = await ExpenseCategory.findAll();
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update expense
router.put('/:id', async (req, res) => {
    try {
        const expense = await Expense.findByPk(req.params.id);
        if (!expense) return res.status(404).json({ error: 'Expense not found' });
        await expense.update(req.body);
        res.json(expense);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});


module.exports = router;
