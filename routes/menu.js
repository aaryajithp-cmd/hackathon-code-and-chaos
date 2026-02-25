const express = require('express');
const router = express.Router();
const Menu = require('../models/Menu');

// ──────────────────────────────────────────
// POST /api/menu — Set tomorrow's menu (chef)
// ──────────────────────────────────────────
router.post('/', async (req, res) => {
    try {
        const { breakfast, lunch, tea, dinner } = req.body;

        if (!breakfast && !lunch && !tea && !dinner) {
            return res.status(400).json({ error: 'At least one meal item is required' });
        }

        const menu = new Menu({ breakfast, lunch, tea, dinner });
        await menu.save();

        res.status(201).json({ message: 'Menu saved successfully', menu });
    } catch (err) {
        console.error('Create menu error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ──────────────────────────────────────────
// GET /api/menu — Get latest menu
// ──────────────────────────────────────────
router.get('/', async (req, res) => {
    try {
        const menu = await Menu.findOne().sort({ createdAt: -1 });
        if (!menu) {
            return res.status(404).json({ error: 'No menu found' });
        }
        res.json({ menu });
    } catch (err) {
        console.error('Get menu error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ──────────────────────────────────────────
// GET /api/menu/all — Get all menus (history)
// ──────────────────────────────────────────
router.get('/all', async (req, res) => {
    try {
        const menus = await Menu.find().sort({ createdAt: -1 }).limit(30);
        res.json({ menus });
    } catch (err) {
        console.error('Get all menus error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
