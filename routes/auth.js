const express = require('express');
const router = express.Router();
const User = require('../models/User');

// ──────────────────────────────────────────
// POST /api/auth/register
// ──────────────────────────────────────────
router.post('/register', async (req, res) => {
    try {
        const { userId, password, role, name } = req.body;

        if (!userId || !password || !role) {
            return res.status(400).json({ error: 'userId, password, and role are required' });
        }

        const existing = await User.findOne({ userId });
        if (existing) {
            return res.status(409).json({ error: 'User already exists' });
        }

        const user = new User({ userId, password, role, name: name || userId });
        await user.save();

        res.status(201).json({
            message: 'User registered successfully',
            user: { userId: user.userId, role: user.role, name: user.name }
        });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ──────────────────────────────────────────
// POST /api/auth/login
// ──────────────────────────────────────────
router.post('/login', async (req, res) => {
    try {
        const { userId, password, role } = req.body;

        if (!userId || !password) {
            return res.status(400).json({ error: 'userId and password are required' });
        }

        const user = await User.findOne({ userId });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (user.password !== password) {
            return res.status(401).json({ error: 'Invalid password' });
        }

        if (role && user.role !== role) {
            return res.status(403).json({ error: `This account is not a ${role} account` });
        }

        res.json({
            message: 'Login successful',
            user: { userId: user.userId, role: user.role, name: user.name }
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
