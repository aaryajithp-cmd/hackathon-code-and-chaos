// ══════════════════════════════════════════════════════════════
//  EcoMess Backend — Express + MongoDB Server
// ══════════════════════════════════════════════════════════════
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();

// ──────────────────────────────────────────
// Middleware
// ──────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from /public
app.use(express.static(path.join(__dirname, 'public')));

// ──────────────────────────────────────────
// MongoDB Connection
// ──────────────────────────────────────────
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecomess';

mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log('╔══════════════════════════════════════╗');
        console.log('║  ✅  MongoDB Connected Successfully  ║');
        console.log('╚══════════════════════════════════════╝');
    })
    .catch(err => {
        console.error('❌ MongoDB Connection Error:', err.message);
        console.log('');
        console.log('💡 Make sure MongoDB is running locally or update MONGODB_URI in .env');
        console.log('   For MongoDB Atlas: mongodb+srv://<user>:<pass>@cluster.mongodb.net/ecomess');
        console.log('   For local MongoDB: mongodb://localhost:27017/ecomess');
    });

// ──────────────────────────────────────────
// API Routes
// ──────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/poll', require('./routes/poll'));
app.use('/api/menu', require('./routes/menu'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/suggestion', require('./routes/suggestion'));

// ──────────────────────────────────────────
// Health Check Route
// ──────────────────────────────────────────
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString()
    });
});

// ──────────────────────────────────────────
// Seed Default Users (runs once on first boot)
// ──────────────────────────────────────────
const User = require('./models/User');

async function seedDefaultUsers() {
    try {
        const count = await User.countDocuments();
        if (count === 0) {
            await User.insertMany([
                { userId: 'student1', password: 'pass123', role: 'student', name: 'Jithu' },
                { userId: 'student2', password: 'pass123', role: 'student', name: 'Student 2' },
                { userId: 'chef1', password: 'chef123', role: 'chef', name: 'Head Chef' }
            ]);
            console.log('🌱 Default users seeded: student1/pass123, chef1/chef123');
        }
    } catch (err) {
        // Ignore duplicate key errors on restart
    }
}

mongoose.connection.once('open', seedDefaultUsers);

// ──────────────────────────────────────────
// Catch-all: serve index (try.html)
// ──────────────────────────────────────────
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'try.html'));
});

// ──────────────────────────────────────────
// Start Server
// ──────────────────────────────────────────
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log('');
    console.log('╔══════════════════════════════════════════════╗');
    console.log(`║  🚀  EcoMess Server running on port ${PORT}       ║`);
    console.log(`║  🌐  http://localhost:${PORT}                    ║`);
    console.log('║  📂  Serving: /public                        ║');
    console.log('╚══════════════════════════════════════════════╝');
    console.log('');
    console.log('API Endpoints:');
    console.log('  POST   /api/auth/register');
    console.log('  POST   /api/auth/login');
    console.log('  GET    /api/poll');
    console.log('  POST   /api/poll');
    console.log('  POST   /api/poll/vote');
    console.log('  GET    /api/menu');
    console.log('  POST   /api/menu');
    console.log('  GET    /api/attendance');
    console.log('  POST   /api/attendance');
    console.log('  GET    /api/attendance/:studentId');
    console.log('  POST   /api/suggestion');
    console.log('  GET    /api/suggestion');
    console.log('  GET    /api/health');
    console.log('');
});
