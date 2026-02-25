const express = require('express');
const router = express.Router();
const Poll = require('../models/Poll');

// ──────────────────────────────────────────
// POST /api/poll — Create a new poll (chef)
// ──────────────────────────────────────────
router.post('/', async (req, res) => {
    try {
        const { options } = req.body;

        if (!options || options.length < 2) {
            return res.status(400).json({ error: 'At least 2 options are required' });
        }

        // Deactivate any existing active polls
        await Poll.updateMany({ active: true }, { active: false });

        const poll = new Poll({
            options,
            votes: new Array(options.length).fill(0),
            votedBy: []
        });
        await poll.save();

        res.status(201).json({ message: 'Poll created successfully', poll });
    } catch (err) {
        console.error('Create poll error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ──────────────────────────────────────────
// GET /api/poll — Get active poll
// ──────────────────────────────────────────
router.get('/', async (req, res) => {
    try {
        const poll = await Poll.findOne({ active: true }).sort({ createdAt: -1 });
        if (!poll) {
            return res.status(404).json({ error: 'No active poll found' });
        }
        res.json({ poll });
    } catch (err) {
        console.error('Get poll error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ──────────────────────────────────────────
// POST /api/poll/vote — Vote on the active poll (student)
// ──────────────────────────────────────────
router.post('/vote', async (req, res) => {
    try {
        const { optionIndex, studentId } = req.body;

        if (optionIndex === undefined || !studentId) {
            return res.status(400).json({ error: 'optionIndex and studentId are required' });
        }

        const poll = await Poll.findOne({ active: true }).sort({ createdAt: -1 });
        if (!poll) {
            return res.status(404).json({ error: 'No active poll found' });
        }

        if (poll.votedBy.includes(studentId)) {
            return res.status(400).json({ error: 'You have already voted' });
        }

        if (optionIndex < 0 || optionIndex >= poll.options.length) {
            return res.status(400).json({ error: 'Invalid option index' });
        }

        poll.votes[optionIndex] += 1;
        poll.votedBy.push(studentId);
        poll.markModified('votes');
        await poll.save();

        res.json({ message: 'Vote recorded', poll });
    } catch (err) {
        console.error('Vote error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ──────────────────────────────────────────
// DELETE /api/poll — Reset / delete active poll (chef)
// ──────────────────────────────────────────
router.delete('/', async (req, res) => {
    try {
        await Poll.updateMany({ active: true }, { active: false });
        res.json({ message: 'Poll deactivated' });
    } catch (err) {
        console.error('Delete poll error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
