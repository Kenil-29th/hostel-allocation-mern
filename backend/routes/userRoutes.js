const express = require('express');
const router = express.Router();
const User = require('../models/User'); 
const { protect, authorize } = require('../middleware/authMiddleware'); 

router.get('/', protect, authorize('admin'), async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (err) {
        console.error('Error fetching users:', err.message);
        res.status(500).send('Server Error');
    }
});

router.get('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }
        res.json(user);
    } catch (err) {
        console.error(`Error fetching user ${req.params.id}:`, err.message);
        if (err.kind === 'ObjectId') {
            return res.status(400).json({ msg: 'Invalid User ID format' });
        }
        res.status(500).send('Server Error');
    }
});

router.put('/:id', protect, authorize('admin'), async (req, res) => {
    const { username, role, password } = req.body;


    try {
        let user = await User.findById(req.params.id).select('+password');
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }


        if (username && username !== user.username) {
            const existingUser = await User.findOne({ username });
            if (existingUser && existingUser._id.toString() !== req.params.id) {
                return res.status(400).json({ msg: 'Username already taken.' });
            }
            user.username = username;
        }

        if (role) {
            if (!['user', 'admin'].includes(role)) {
                return res.status(400).json({ msg: 'Invalid role specified.' });
            }
            user.role = role;
        }

        if (password) {
            if (password.length < 6) {
                return res.status(400).json({ msg: 'Password must be at least 6 characters long.' });
            }
            user.password = password; 
            user.markModified('password'); 
        } else {
        }


        const updatedUser = await user.save();

        const { password: updatedPassword, ...userWithoutPassword } = updatedUser.toObject();
        res.json({ msg: 'User updated successfully', user: userWithoutPassword });

    } catch (err) {
        console.error('[UserRoutes] Error updating user:', err.message);
        if (err.kind === 'ObjectId') {
            return res.status(400).json({ msg: 'Invalid User ID format' });
        }
        res.status(500).send('Server Error');
    }
});

router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        if (req.user.id.toString() === req.params.id) {
            return res.status(403).json({ msg: 'You cannot delete your own user account through this interface.' });
        }

        const Student = require('../models/Student');
        const studentRecord = await Student.findOne({ user: req.params.id });
        if (studentRecord) {
            return res.status(400).json({ msg: 'Cannot delete user: A student record is linked to this user. Please delete the student record first.' });
        }

        await User.deleteOne({ _id: req.params.id });
        res.json({ msg: 'User removed successfully' });
    } catch (err) {
        console.error('[UserRoutes] Error deleting user:', err.message);
        if (err.kind === 'ObjectId') {
            return res.status(400).json({ msg: 'Invalid User ID format' });
        }
        res.status(500).send('Server Error');
    }
});

module.exports = router;
