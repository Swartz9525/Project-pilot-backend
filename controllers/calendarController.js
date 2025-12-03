const { Event } = require('../models/event');
const mongoose = require('mongoose');

// ----------------- CREATE EVENT -----------------
const createEvent = async (req, res) => {
    try {
        const { eventName, type, date, time, repeat, repeatEnd, users } = req.body;

        if (!eventName || !eventName.trim()) return res.json({ success: false, message: 'Event name is required' });
        if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return res.json({ success: false, message: 'Valid date in YYYY-MM-DD format is required' });
        if (!users || !Array.isArray(users) || users.length === 0) return res.json({ success: false, message: 'At least one user is required' });

        // Convert users to numbers and remove duplicates
        const numericUsers = [...new Set(users.map(u => Number(u)))];

        const event = new Event({
            eventName: eventName.trim(),
            type: type || 'work',
            date,
            time: time || undefined,
            repeat: repeat || 'none',
            repeatEnd: repeatEnd || undefined,
            users: numericUsers
        });

        const savedEvent = await event.save();
        return res.json({ success: true, event: savedEvent, message: 'Event created successfully' });
    } catch (err) {
        console.error('❌ Error creating event:', err);
        if (err.name === 'ValidationError') {
            const messages = Object.values(err.errors).map(e => e.message);
            return res.json({ success: false, message: messages.join(', ') });
        }
        return res.json({ success: false, message: 'Failed to create event: ' + err.message });
    }
};

// ----------------- UPDATE EVENT -----------------
const updateEvent = async (req, res) => {
    try {
        const eventId = req.params.id;
        const { eventName, type, date, time, repeat, repeatEnd, users } = req.body;

        if (!mongoose.Types.ObjectId.isValid(eventId)) return res.status(400).json({ success: false, message: 'Invalid event ID' });

        // Convert users to numbers and remove duplicates
        const numericUsers = Array.isArray(users) ? [...new Set(users.map(u => Number(u)))] : [];

        // If repeat is none, remove repeatEnd
        const repeatEndValue = repeat === 'none' ? undefined : repeatEnd;

        const updatedEvent = await Event.findByIdAndUpdate(
            eventId,
            { eventName, type, date, time, repeat, repeatEnd: repeatEndValue, users: numericUsers },
            { new: true, runValidators: true }
        );

        if (!updatedEvent) return res.status(404).json({ success: false, message: 'Event not found' });
        return res.json({ success: true, event: updatedEvent, message: 'Event updated successfully' });
    } catch (err) {
        console.error('❌ Error updating event:', err);
        if (err.name === 'ValidationError') {
            const messages = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ success: false, message: messages.join(', ') });
        }
        return res.status(500).json({ success: false, message: 'Failed to update event: ' + err.message });
    }
};

// ----------------- GET EVENTS BY USER -----------------
const getEventsByUser = async (req, res) => {
    try {
        const userId = Number(req.params.userId);
        if (isNaN(userId)) return res.json({ success: false, message: 'Invalid user ID' });

        const events = await Event.find({ users: userId });
        return res.json({ success: true, events, message: events.length ? 'Events fetched' : 'No events found' });
    } catch (err) {
        console.error('❌ Error fetching events:', err);
        return res.json({ success: false, message: 'Failed to fetch events' });
    }
};

// ----------------- DELETE EVENT -----------------
const deleteEvent = async (req, res) => {
    try {
        const eventId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(eventId)) return res.json({ success: false, message: 'Invalid event ID' });

        const deleted = await Event.findByIdAndDelete(eventId);
        if (!deleted) return res.json({ success: false, message: 'Event not found' });

        return res.json({ success: true, message: 'Event deleted successfully' });
    } catch (err) {
        console.error('❌ Error deleting event:', err);
        return res.json({ success: false, message: 'Failed to delete event' });
    }
};

module.exports = {
    createEvent,
    updateEvent,
    getEventsByUser,
    deleteEvent
};
