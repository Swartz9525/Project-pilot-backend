const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    eventName: {
        type: String,
        required: [true, 'Event name is required'],
        trim: true,
        maxlength: [100, 'Event name cannot exceed 100 characters']
    },
    type: {
        type: String,
        enum: {
            values: ['work', 'meeting', 'deadline', 'personal', 'other'],
            message: 'Event type must be work, meeting, deadline, personal, or other'
        },
        required: [true, 'Event type is required']
    },
    date: {
        type: String,
        required: [true, 'Event date is required'],
        match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
        validate: {
            validator: function (value) {
                const date = new Date(value);
                return date instanceof Date && !isNaN(date);
            },
            message: 'Date must be a valid calendar date'
        }
    },
    time: {
        type: String,
        match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Time must be in HH:MM format']
    },
    repeat: {
        type: String,
        enum: ['none', 'daily', 'weekly', 'monthly', 'yearly'],
        default: 'none'
    },
    repeatEnd: {
        type: String,
        match: [/^\d{4}-\d{2}-\d{2}$/, 'Repeat end date must be in YYYY-MM-DD format'],
        validate: {
            validator: function (value) {
                if (!value) return true;
                const eventDate = new Date(this.date);
                const repeatEndDate = new Date(value);
                eventDate.setHours(0, 0, 0, 0);
                repeatEndDate.setHours(0, 0, 0, 0);
                return repeatEndDate >= eventDate;
            },
            message: 'Repeat end date must be on or after event date'
        }
    },
    users: [{
        type: Number,
        required: [true, 'At least one user is required'],
        min: [1, 'User ID must be positive number']
    }]
}, {
    timestamps: true
});

// Index for faster queries
eventSchema.index({ users: 1, date: 1 });
eventSchema.index({ date: 1 });

// Pre-save cleanup
eventSchema.pre('save', function (next) {
    if (this.repeat === 'none') this.repeatEnd = undefined;
    if (this.eventName) this.eventName = this.eventName.trim();
    if (this.users && this.users.length > 0) this.users = [...new Set(this.users)];
    next();
});

const Event = mongoose.model('Event', eventSchema);
module.exports = { Event };
