const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const Student = require('../models/Student'); 
const { protect, authorize } = require('../middleware/authMiddleware'); 

router.get('/', protect, async (req, res) => { 
    try {
        const { roomNumber, genderType, isAvailable } = req.query; 
        const filter = {};

        if (roomNumber) {
            filter.roomNumber = { $regex: roomNumber, $options: 'i' };
        }
        if (genderType) {
            filter.genderType = genderType;
        }
        if (isAvailable !== undefined) { 
            filter.isAvailable = isAvailable === 'true'; 
        }

        const rooms = await Room.find(filter).sort({ roomNumber: 1 }); 
        res.json(rooms);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.get('/:id', protect, async (req, res) => { 
    try {
        const room = await Room.findById(req.params.id).populate('allocatedStudents');
        if (!room) {
            return res.status(404).json({ msg: 'Room not found' });
        }
        res.json(room);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(400).json({ msg: 'Invalid Room ID format.' });
        }
        res.status(500).send('Server Error');
    }
});

router.post('/', protect, authorize('admin'), async (req, res) => { 
    const { roomNumber, capacity, genderType, amenities } = req.body;

    if (!roomNumber || !capacity || !genderType) {
        return res.status(400).json({ msg: 'Please enter all required fields: Room Number, Capacity, Gender Type.' });
    }
    if (capacity <= 0) {
        return res.status(400).json({ msg: 'Capacity must be a positive number.' });
    }
    if (!['Male', 'Female', 'Mixed'].includes(genderType)) {
        return res.status(400).json({ msg: 'Invalid Gender Type. Must be Male, Female, or Mixed.' });
    }

    try {
        let room = await Room.findOne({ roomNumber: roomNumber });
        if (room) {
            return res.status(400).json({ msg: 'Room with this number already exists.' });
        }

        room = new Room({
            roomNumber,
            capacity,
            genderType,
            amenities: amenities || [], 
            currentOccupancy: 0, 
            isAvailable: true 
        });

        await room.save();
        res.status(201).json(room); 
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.put('/:id', protect, authorize('admin'), async (req, res) => { 
    const { roomNumber, capacity, genderType, amenities } = req.body;

    const roomFields = {};
    if (roomNumber) roomFields.roomNumber = roomNumber;
    if (capacity !== undefined) roomFields.capacity = capacity;
    if (genderType) roomFields.genderType = genderType;
    if (amenities) roomFields.amenities = amenities;

    try {
        let room = await Room.findById(req.params.id);
        if (!room) {
            return res.status(404).json({ msg: 'Room not found.' });
        }

        if (roomNumber && roomNumber !== room.roomNumber) {
            const existingRoom = await Room.findOne({ roomNumber: roomNumber });
            if (existingRoom && existingRoom._id.toString() !== req.params.id) {
                return res.status(400).json({ msg: 'Room with this number already exists.' });
            }
        }

        if (capacity !== undefined && capacity < room.currentOccupancy) {
            return res.status(400).json({ msg: `Capacity cannot be less than current occupancy (${room.currentOccupancy}).` });
        }
        if (capacity !== undefined) {
             roomFields.isAvailable = capacity > room.currentOccupancy;
        }


        if (genderType && genderType !== 'Mixed' && room.currentOccupancy > 0) {
            const allocatedStudents = await Student.find({ _id: { $in: room.allocatedStudents } });
            if (allocatedStudents.some(s => s.gender !== genderType)) {
                return res.status(400).json({ msg: `Cannot change room gender type to '${genderType}' as it has existing allocated students of different genders.` });
            }
        }

        room = await Room.findByIdAndUpdate(
            req.params.id,
            { $set: roomFields }, 
            { new: true, runValidators: true }
        );

        res.json(room); 
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(400).json({ msg: 'Invalid Room ID format.' });
        }
        res.status(500).send('Server Error');
    }
});


router.delete('/:id', protect, authorize('admin'), async (req, res) => { 
    try {
        const room = await Room.findById(req.params.id);
        if (!room) {
            return res.status(404).json({ msg: 'Room not found.' });
        }

        if (room.currentOccupancy > 0) {
            return res.status(400).json({ msg: 'Cannot delete room with allocated students. Please deallocate students from this room first.' });
        }

        await Room.deleteOne({ _id: req.params.id });
        res.json({ msg: 'Room removed successfully.' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(400).json({ msg: 'Invalid Room ID format.' });
        }
        res.status(500).send('Server Error');
    }
});


module.exports = router;
