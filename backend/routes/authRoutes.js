const express = require('express');
const router = express.Router();
const User = require('../models/User'); 
const jwt = require('jsonwebtoken'); 
const { protect } = require('../middleware/authMiddleware'); 

router.post('/register', async (req, res) => {
    const { username, password, role } = req.body;
    try {
let user = await User.findOne({ username });
if (user) {
    return res.status(400).json({ msg: 'User already exists' });
}

user = new User({
    username,
    password, 
    role: role || 'user' 
});

await user.save();

const payload = {
    user: {
id: user.id, 
role: user.role
    }
};

jwt.sign(
    payload,
    process.env.JWT_SECRET, 
    { expiresIn: '1h' }, 
    (err, token) => {
if (err) throw err; 
res.json({ msg: 'User registered successfully!', token, user: { id: user.id, username: user.username, role: user.role } });
    }
);
    } catch (err) {
console.error(err.message); 
res.status(500).send('Server Error'); 
    }
});

router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
let user = await User.findOne({ username }).select('+password');
if (!user) {
    return res.status(400).json({ msg: 'Invalid Credentials' }); 
}

const isMatch = await user.matchPassword(password);
if (!isMatch) {
    return res.status(400).json({ msg: 'Invalid Credentials' });
}

const payload = {
    user: {
id: user.id,
role: user.role
    }
};

jwt.sign(
    payload,
    process.env.JWT_SECRET,
    { expiresIn: '1h' },
    (err, token) => {
if (err) throw err;
const { password, ...userWithoutPassword } = user.toObject();
res.json({ msg: 'Logged in successfully!', token, user: userWithoutPassword });
    }
);
    } catch (err) {
console.error(err.message);
res.status(500).send('Server Error');
    }
});

router.get('/me', protect, async (req, res) => {
    try {
const user = await User.findById(req.user.id).select('-password'); 
if (!user) {
    return res.status(404).json({ msg: 'User not found' });
}
res.json(user);
    } catch (err) {
console.error(err.message);
res.status(500).send('Server Error');
    }
});

module.exports = router;
