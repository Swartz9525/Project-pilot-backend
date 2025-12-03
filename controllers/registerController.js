const bcrypt = require('bcryptjs');
const { User } = require('../models/user');
const {
    validateEmail,
    validatePassword,
    validateMobile,
    validateUsername,
    sanitizeString
} = require('../utils/validators');

// 🧠 Register Controller
const register = async (req, res) => {
    try {
        const { username, email, password, mobile, dob, gender, role } = req.body;

        // 🔍 Validate required fields
        if (!username || !email || !password || !mobile || !role || !dob || !gender) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // 🔒 Validate email format
        if (!validateEmail(email)) {
            return res.status(400).json({ message: 'Invalid email format' });
        }

        // 🔒 Validate username
        const usernameValidation = validateUsername(username);
        if (!usernameValidation.valid) {
            return res.status(400).json({ message: usernameValidation.message });
        }

        // 🔒 Validate password strength
        const passwordValidation = validatePassword(password);
        if (!passwordValidation.valid) {
            return res.status(400).json({ message: passwordValidation.message });
        }

        // 🔒 Validate mobile number
        if (!validateMobile(mobile)) {
            return res.status(400).json({ message: 'Mobile number must be exactly 10 digits' });
        }

        // 🔍 Check if email exists
        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
            return res.status(409).json({ message: 'Email already exists' });
        }

        // 🔐 Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 🧹 Sanitize string inputs
        const sanitizedUsername = sanitizeString(username);

        // 🆕 Create new user
        const newUser = new User({
            username: sanitizedUsername,
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            mobile,
            dob,
            gender,
            role
        });

        await newUser.save();

        return res.status(201).json({
            success: true,
            message: 'User registered successfully',
            user: {
                id: newUser._id,
                username: newUser.username,
                email: newUser.email,
                mobile: newUser.mobile,
                dob: newUser.dob,
                gender: newUser.gender,
                role: newUser.role,
                createdAt: newUser.createdAt
            }
        });

    } catch (err) {
        console.error('❌ Error registering user:', err);
        return res.status(500).json({ message: 'Server error. Please try again.' });
    }
};

module.exports = { register };
