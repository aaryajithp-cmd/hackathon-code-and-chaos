const express = require('express');
const router = express.Router();
const Suggestion = require('../models/Suggestion');

// ──────────────────────────────────────────
// POST /api/suggestion — Submit a suggestion (student)
// ──────────────────────────────────────────
router.post('/', async (req, res) => {
    try {
        const { studentId, text } = req.body;

        if (!studentId || !text) {
            return res.status(400).json({ error: 'studentId and text are required' });
        }

        const suggestion = new Suggestion({ studentId, text });
        await suggestion.save();

        res.status(201).json({ message: 'Suggestion saved', suggestion });
    } catch (err) {
        console.error('Suggestion error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ──────────────────────────────────────────
// GET /api/suggestion — Get all suggestions (chef)
// ──────────────────────────────────────────
router.get('/', async (req, res) => {
    try {
        const suggestions = await Suggestion.find().sort({ createdAt: -1 }).limit(50);
        res.json({ suggestions });
    } catch (err) {
        console.error('Get suggestions error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
