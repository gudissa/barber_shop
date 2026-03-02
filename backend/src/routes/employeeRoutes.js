const express = require('express');
const router = express.Router();
const { Employee } = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Get all employees
router.get('/', async (req, res) => {
    try {
        const employees = await Employee.findAll({
            attributes: { exclude: ['password'] }
        });
        res.json(employees);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Login
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const employee = await Employee.findOne({ where: { username } });
        if (!employee || !(await bcrypt.compare(password, employee.password))) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        const token = jwt.sign(
            { id: employee.employee_id, role: employee.role_type },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );
        res.json({ token, user: { id: employee.employee_id, name: employee.full_name, role: employee.role_type } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update credentials
router.put('/:id/credentials', async (req, res) => {
    const { id } = req.params;
    const { username, password } = req.body;
    try {
        const employee = await Employee.findByPk(id);
        if (!employee) return res.status(404).json({ error: 'Employee not found' });

        const updates = {};
        if (username) updates.username = username;
        if (password) updates.password = await bcrypt.hash(password, 10);

        await employee.update(updates);
        res.json({ message: 'Credentials updated successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Create employee
router.post('/', async (req, res) => {
    try {
        const data = { ...req.body };
        if (data.password) data.password = await bcrypt.hash(data.password, 10);
        const employee = await Employee.create(data);
        res.status(201).json(employee);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Update employee
router.put('/:id', async (req, res) => {
    try {
        const employee = await Employee.findByPk(req.params.id);
        if (!employee) return res.status(404).json({ error: 'Employee not found' });

        const data = { ...req.body };
        if (data.password) delete data.password; // Use specialized route for credentials

        await employee.update(data);
        res.json(employee);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});


module.exports = router;
