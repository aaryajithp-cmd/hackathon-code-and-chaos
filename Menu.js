const mongoose = require('mongoose');

const menuSchema = new mongoose.Schema({
    breakfast: {
        type: String,
        default: ''
    },
    lunch: {
        type: String,
        default: ''
    },
    tea: {
        type: String,
        default: ''
    },
    dinner: {
        type: String,
        default: ''
    },
    date: {
        type: String,
        default: () => {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            return tomorrow.toISOString().split('T')[0];
        }
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Menu', menuSchema);
