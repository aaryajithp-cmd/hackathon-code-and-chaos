const mongoose = require('mongoose');

const pollSchema = new mongoose.Schema({
    options: {
        type: [String],
        required: true,
        validate: [arr => arr.length >= 2, 'Poll must have at least 2 options']
    },
    votes: {
        type: [Number],
        default: [0, 0]
    },
    votedBy: {
        type: [String],
        default: []
    },
    active: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Poll', pollSchema);
