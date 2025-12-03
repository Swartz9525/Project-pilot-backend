const { User } = require('../models/user');
const bcrypt = require('bcryptjs');
const { validatePassword, validateMobile, validateArrayLength, sanitizeString } = require('../utils/validators');

// 📝 Update Profile Controller
const updateProfile = async (req, res) => {
    try {
        const { user_Id } = req.params; // numeric user ID from URL
        const { mobile, bio, skills } = req.body; // editable fields

        // 🔍 Find user by user_Id
        const user = await User.findOne({ user_Id });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // 🔒 Validate mobile if provided
        if (mobile !== undefined && mobile !== '') {
            if (!validateMobile(mobile)) {
                return res.status(400).json({ message: 'Mobile number must be exactly 10 digits' });
            }
        }

        // 🔒 Validate skills array if provided
        if (skills !== undefined) {
            const skillsValidation = validateArrayLength(skills, 10, 'Skills');
            if (!skillsValidation.valid) {
                return res.status(400).json({ message: skillsValidation.message });
            }
        }

        // ✏️ Update only editable fields
        if (mobile !== undefined) user.mobile = mobile;
        if (bio !== undefined) user.bio = sanitizeString(bio);
        if (skills !== undefined) user.skills = skills.map(skill => sanitizeString(skill));

        await user.save();

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            user: {
                user_Id: user.user_Id,
                username: user.username,
                email: user.email,
                mobile: user.mobile,
                dob: user.dob,
                gender: user.gender,
                role: user.role,
                position: user.position,
                bio: user.bio,
                skills: user.skills,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        });
    } catch (err) {
        console.error('❌ Error updating profile:', err);
        return res.status(500).json({ message: 'Server error. Please try again.' });
    }
};

const changePassword = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const userId = req.user.id; // set by authMiddleware
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: 'Please provide both current and new password.' });
        }

        // 🔒 Validate new password strength
        const passwordValidation = validatePassword(newPassword);
        if (!passwordValidation.valid) {
            return res.status(400).json({ message: passwordValidation.message });
        }

        // 🔒 Check if new password is same as current
        if (currentPassword === newPassword) {
            return res.status(400).json({ message: 'New password must be different from current password' });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });
        if (!user.password) return res.status(500).json({ message: 'User has no password set' });

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Current password is incorrect' });

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await user.save();

        res.status(200).json({ message: 'Password updated successfully!' });
    } catch (err) {
        console.error('Change password error:', err.message);
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
};



module.exports = { updateProfile, changePassword };
