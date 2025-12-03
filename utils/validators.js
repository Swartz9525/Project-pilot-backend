/**
 * Validation Utilities
 * Reusable validation functions for backend API
 */

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} - True if valid email format
 */
const validateEmail = (email) => {
    if (!email || typeof email !== 'string') return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {{ valid: boolean, message: string }} - Validation result
 */
const validatePassword = (password) => {
    if (!password || typeof password !== 'string') {
        return { valid: false, message: 'Password is required' };
    }

    if (password.length < 6) {
        return { valid: false, message: 'Password must be at least 6 characters long' };
    }

    if (!/\d/.test(password)) {
        return { valid: false, message: 'Password must contain at least one number' };
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        return { valid: false, message: 'Password must contain at least one special character' };
    }

    return { valid: true, message: 'Password is strong' };
};

/**
 * Validate mobile number (10 digits)
 * @param {string} mobile - Mobile number to validate
 * @returns {boolean} - True if valid mobile format
 */
const validateMobile = (mobile) => {
    if (!mobile || typeof mobile !== 'string') return false;
    const mobileRegex = /^[0-9]{10}$/;
    return mobileRegex.test(mobile.trim());
};

/**
 * Validate date format (YYYY-MM-DD)
 * @param {string} date - Date string to validate
 * @returns {boolean} - True if valid date format
 */
const validateDate = (date) => {
    if (!date || typeof date !== 'string') return false;
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) return false;

    const parsedDate = new Date(date);
    return parsedDate instanceof Date && !isNaN(parsedDate);
};

/**
 * Validate date range (startDate must be before endDate)
 * @param {string} startDate - Start date (YYYY-MM-DD)
 * @param {string} endDate - End date (YYYY-MM-DD)
 * @returns {{ valid: boolean, message: string }} - Validation result
 */
const validateDateRange = (startDate, endDate) => {
    if (!validateDate(startDate) || !validateDate(endDate)) {
        return { valid: false, message: 'Invalid date format. Use YYYY-MM-DD' };
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start >= end) {
        return { valid: false, message: 'Start date must be before due date' };
    }

    return { valid: true, message: 'Date range is valid' };
};

/**
 * Sanitize string input to prevent XSS
 * @param {string} str - String to sanitize
 * @returns {string} - Sanitized string
 */
const sanitizeString = (str) => {
    if (!str || typeof str !== 'string') return '';

    return str
        .trim()
        .replace(/[<>]/g, '') // Remove < and > to prevent HTML injection
        .replace(/javascript:/gi, '') // Remove javascript: protocol
        .replace(/on\w+\s*=/gi, ''); // Remove event handlers like onclick=
};

/**
 * Validate username
 * @param {string} username - Username to validate
 * @returns {{ valid: boolean, message: string }} - Validation result
 */
const validateUsername = (username) => {
    if (!username || typeof username !== 'string') {
        return { valid: false, message: 'Username is required' };
    }

    const trimmed = username.trim();

    if (trimmed.length < 3) {
        return { valid: false, message: 'Username must be at least 3 characters long' };
    }

    if (trimmed.length > 30) {
        return { valid: false, message: 'Username must not exceed 30 characters' };
    }

    // Allow letters, numbers, underscore, and hyphen
    if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
        return { valid: false, message: 'Username can only contain letters, numbers, underscore, and hyphen' };
    }

    return { valid: true, message: 'Username is valid' };
};

/**
 * Validate positive number
 * @param {number} num - Number to validate
 * @param {string} fieldName - Name of the field for error message
 * @returns {{ valid: boolean, message: string }} - Validation result
 */
const validatePositiveNumber = (num, fieldName = 'Value') => {
    if (num === undefined || num === null) {
        return { valid: false, message: `${fieldName} is required` };
    }

    const parsed = Number(num);

    if (isNaN(parsed)) {
        return { valid: false, message: `${fieldName} must be a number` };
    }

    if (parsed <= 0) {
        return { valid: false, message: `${fieldName} must be greater than 0` };
    }

    return { valid: true, message: `${fieldName} is valid` };
};

/**
 * Validate priority value
 * @param {string} priority - Priority to validate
 * @returns {boolean} - True if valid priority
 */
const validatePriority = (priority) => {
    const validPriorities = ['Low', 'Medium', 'High'];
    return validPriorities.includes(priority);
};

/**
 * Validate array length
 * @param {Array} arr - Array to validate
 * @param {number} max - Maximum allowed length
 * @param {string} fieldName - Name of the field
 * @returns {{ valid: boolean, message: string }} - Validation result
 */
const validateArrayLength = (arr, max, fieldName = 'Array') => {
    if (!Array.isArray(arr)) {
        return { valid: false, message: `${fieldName} must be an array` };
    }

    if (arr.length === 0) {
        return { valid: false, message: `${fieldName} cannot be empty` };
    }

    if (arr.length > max) {
        return { valid: false, message: `${fieldName} cannot have more than ${max} items` };
    }

    return { valid: true, message: `${fieldName} is valid` };
};

module.exports = {
    validateEmail,
    validatePassword,
    validateMobile,
    validateDate,
    validateDateRange,
    sanitizeString,
    validateUsername,
    validatePositiveNumber,
    validatePriority,
    validateArrayLength
};
