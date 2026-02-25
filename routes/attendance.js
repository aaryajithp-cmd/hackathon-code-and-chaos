const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');

// ──────────────────────────────────────────
// POST /api/attendance — Save student attendance
// ──────────────────────────────────────────
router.post('/', async (req, res) => {
    try {
        const { studentId, days } = req.body;

        if (!studentId || !days || days.length === 0) {
            return res.status(400).json({ error: 'studentId and at least one day are required' });
        }

        const mealsConfirmed = days.length;
        const wasteSaved = parseFloat((mealsConfirmed * 0.25).toFixed(2));
        const rewardPoints = mealsConfirmed * 15;

        const attendance = new Attendance({
            studentId,
            days,
            mealsConfirmed,
            wasteSaved,
            rewardPoints
        });
        await attendance.save();

        res.status(201).json({
            message: 'Attendance confirmed',
            attendance
        });
    } catch (err) {
        console.error('Attendance error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ──────────────────────────────────────────
// GET /api/attendance/:studentId — Get student's attendance stats
// ──────────────────────────────────────────
router.get('/:studentId', async (req, res) => {
    try {
        const records = await Attendance.find({ studentId: req.params.studentId })
            .sort({ createdAt: -1 });

        const totals = records.reduce((acc, r) => ({
            mealsConfirmed: acc.mealsConfirmed + r.mealsConfirmed,
            wasteSaved: acc.wasteSaved + r.wasteSaved,
            rewardPoints: acc.rewardPoints + r.rewardPoints
        }), { mealsConfirmed: 0, wasteSaved: 0, rewardPoints: 0 });

        res.json({
            records,
            totals: {
                ...totals,
                wasteSaved: parseFloat(totals.wasteSaved.toFixed(2))
            }
        });
    } catch (err) {
        console.error('Get attendance error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ──────────────────────────────────────────
// GET /api/attendance — Get all attendance (chef dashboard)
// ──────────────────────────────────────────
router.get('/', async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayRecords = await Attendance.find({
            createdAt: { $gte: today }
        });

        const totalStudents = new Set(todayRecords.map(r => r.studentId)).size;
        const totalMeals = todayRecords.reduce((sum, r) => sum + r.mealsConfirmed, 0);

        // Get last 7 days waste data for chart
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const weekRecords = await Attendance.find({
            createdAt: { $gte: sevenDaysAgo }
        });

        const dailyWaste = {};
        const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const key = d.toISOString().split('T')[0];
            dailyWaste[key] = 0;
        }

        weekRecords.forEach(r => {
            const key = r.createdAt.toISOString().split('T')[0];
            if (dailyWaste[key] !== undefined) {
                dailyWaste[key] += r.wasteSaved;
            }
        });

        const chartLabels = Object.keys(dailyWaste).map(d => {
            const date = new Date(d);
            return dayLabels[date.getDay()];
        });
        const chartData = Object.values(dailyWaste).map(v => parseFloat(v.toFixed(1)));

        res.json({
            totalStudents,
            totalMeals,
            suggestedRice: Math.round(totalStudents * 0.25),
            wastePercent: totalStudents > 0 ? Math.round((1 - totalMeals / (totalStudents * 4)) * 100) : 0,
            chartLabels,
            chartData
        });
    } catch (err) {
        console.error('Get all attendance error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
