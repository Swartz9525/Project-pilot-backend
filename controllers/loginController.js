const { User } = require('../models/user');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { validateEmail, sanitizeString } = require('../utils/validators');

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 🧠 Validate input
        if (!email || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // 🔒 Validate email format
        if (!validateEmail(email)) {
            return res.status(400).json({ message: 'Invalid email format' });
        }

        // 🔒 Validate password length
        if (password.length < 6) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // 🧹 Sanitize email input
        const sanitizedEmail = email.toLowerCase().trim();

        // 🔍 Find user by email
        const user = await User.findOne({ email: sanitizedEmail });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // 🔒 Compare hashed passwords
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid password' });
        }

        // 🎟️ Generate JWT token (optional but recommended)
        const token = jwt.sign(
            { id: user._id, email: user.email },
            process.env.JWT_SECRET || 'projectpilotsecret',
            { expiresIn: '7d' }
        );

        // ✅ Success response
        res.status(200).json({
            message: 'Login successful',
            user: {
                id: user._id,
                user_Id: user.user_Id,       // add this
                username: user.username,
                email: user.email,
                mobile: user.mobile,
                dob: user.dob,
                gender: user.gender,
                role: user.role,
                position: user.position,
                skills: user.skills,
                bio: user.bio
            },
            token,
        });

    } catch (err) {
        console.error('❌ Login error:', err);
        res.status(500).json({ message: 'Server error. Please try again.' });
    }
};

module.exports = { login };
