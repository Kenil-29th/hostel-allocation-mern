const jwt = require('jsonwebtoken');
const User = require('../models/User'); 

const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1]; 
    }

    if (!token) {
        return res.status(401).json({ msg: 'Not authorized, no token' });
    }

    try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = await User.findById(decoded.user.id).select('-password');

    if (!req.user) {
        return res.status(401).json({ msg: 'Not authorized, user not found' });
    }

    next(); 
    } catch (err) {
        console.error('Token verification error:', err.message);
        return res.status(401).json({ msg: 'Not authorized, token failed' });
    }
};

const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ msg: `User role ${req.user ? req.user.role : 'unauthenticated'} is not authorized to access this route` });
            }
        next(); 
    };
};

module.exports = { protect, authorize };
