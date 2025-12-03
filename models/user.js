const mongoose = require('mongoose');
const { Counter } = require('./counter');

const userSchema = new mongoose.Schema(
    {
        user_Id: {
            type: Number,
            unique: true
        },

        username: {
            type: String,
            required: [true, 'Username is required'],
            trim: true,
            minlength: [3, 'Username must be at least 3 characters long'],
        },

        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
        },

        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [6, 'Password must be at least 6 characters long'],
        },

        mobile: {
            type: String,
            required: [true, 'Mobile number is required'],
            trim: true,
            match: [/^[0-9]{10}$/, 'Mobile number must be 10 digits'],
        },

        dob: {
            type: Date,
            required: [true, 'Date of birth is required'],
        },

        gender: {
            type: String,
            required: [true, 'Gender is required'],
            enum: ['male', 'female', 'other'],
        },

        role: {
            type: String,
            required: [true, 'Role is required'],
            enum: [
                'frontend developer',
                'backend developer',
                'full stack developer',
                'ui/ux designer',
                'data analyst',
                'mobile developer',
                'devops engineer',
                'test engineer',
                'java developer',
                'qa engineer',
                'product manager',
                'other'
            ],
            trim: true
        },

        // -------- DEFAULT FIELDS --------
        position: {
            type: String,
            enum: ['Associate SDE', 'SDE', 'Senior SDE'],
            default: 'Associate SDE',
            trim: true,
        },

        bio: {
            type: String,
            default: 'Write about your self',
            trim: true,
        },

        skills: {
            type: [String],  // Multiple values allowed
            default: [],
        }
    },
    { timestamps: true } // createdAt & updatedAt auto
);

userSchema.pre('save', async function (next) {
    if (this.isNew) {
        const counter = await Counter.findOneAndUpdate(
            { id: 'user_Id' },
            { $inc: { seq: 1 } },
            { new: true, upsert: true }
        );
        this.user_Id = counter.seq;
    }
    next();
});

const User = mongoose.model('User', userSchema);
module.exports = { User };
