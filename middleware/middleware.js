const jwt = require('jsonwebtoken');

const middleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({ message: 'No token provided' });
        }

        const token = authHeader.split(' ')[1]; // Bearer <token>
        if (!token) {
            return res.status(401).json({ message: 'Invalid authorization format' });
        }

        if (!process.env.JWT_SECRET) {
            console.warn('⚠️ JWT_SECRET not defined. Using fallback secret!');
        }

        const decoded = await new Promise((resolve, reject) => {
            jwt.verify(token, process.env.JWT_SECRET || 'projectpilotsecret', (err, decoded) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(decoded);
                }
            });
        });

        req.user = decoded; // { id, email }
        next();

    } catch (err) {
        console.error('❌ Middleware error:', err.message);
        return res.status(401).json({ message: 'Invalid token', error: err.message });
    }
};

module.exports = { middleware };
