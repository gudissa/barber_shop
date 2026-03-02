const express = require('express');
const router = express.Router();
const { Service } = require('../models');

// Get all services
router.get('/', async (req, res) => {
    try {
        const services = await Service.findAll({ where: { status: 'active' } });
        res.json(services);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create service
router.post('/', async (req, res) => {
    try {
        const service = await Service.create(req.body);
        res.status(201).json(service);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Update service
router.put('/:id', async (req, res) => {
    try {
        const service = await Service.findByPk(req.params.id);
        if (!service) return res.status(404).json({ error: 'Service not found' });
        await service.update(req.body);
        res.json(service);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
