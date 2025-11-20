const express = require('express');
const router = express.Router();
const Room = require('../models/Room'); 
const Student = require('../models/Student'); 
const { protect, authorize } = require('../middleware/authMiddleware'); 

router.get('/overview', protect, authorize('admin'), async (req, res) => {
    try {
        const totalRooms = await Room.countDocuments();
        const allocatedRooms = await Room.countDocuments({ status: 'occupied' });
        const availableRooms = totalRooms - allocatedRooms;

        const totalCapacity = (await Room.aggregate([
            { $group: { _id: null, totalCapacity: { $sum: '$capacity' } } }
        ]))[0]?.totalCapacity || 0;

        const allocatedStudentsCount = await Student.countDocuments({ room: { $ne: null } });

        const malesAllocated = await Student.countDocuments({ gender: 'Male', room: { $ne: null } });
        const femalesAllocated = await Student.countDocuments({ gender: 'Female', room: { $ne: null } });
        const othersAllocated = await Student.countDocuments({ gender: 'Other', room: { $ne: null } });

        const unallocatedStudentsCount = await Student.countDocuments({ room: null });

        res.json({
            totalRooms,
            allocatedRooms,
            availableRooms,
            totalCapacity,
            allocatedStudentsCount,
            unallocatedStudentsCount,
            malesAllocated,
            femalesAllocated,
            othersAllocated
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.post('/room/:roomId/student/:studentId', protect, authorize('admin'), async (req, res) => {
    try {
        const room = await Room.findById(req.params.roomId);
        const student = await Student.findById(req.params.studentId);

        if (!room) {
            return res.status(404).json({ msg: 'Room not found' });
        }
        if (!student) {
            return res.status(404).json({ msg: 'Student not found' });
        }

        if (student.room) {
            return res.status(400).json({ msg: 'Student is already allocated to a room. Please deallocate first.' });
        }

        const studentsInRoom = await Student.countDocuments({ room: room._id });
        if (studentsInRoom >= room.capacity) {
            return res.status(400).json({ msg: 'Room is at full capacity.' });
        }

        if (room.type !== 'Mixed' && student.gender !== room.type) {
            return res.status(400).json({ msg: `Cannot allocate ${student.gender} student to a ${room.type} room.` });
        }
        
        if (room.type === 'Mixed') {
            const existingStudentsInRoom = await Student.find({ room: room._id });
            const hasOppositeGender = existingStudentsInRoom.some(existingStudent => existingStudent.gender !== student.gender);
            
            if (hasOppositeGender && existingStudentsInRoom.length > 0 && room.capacity === 1) {
                const differentGenderExists = existingStudentsInRoom.some(existing => existing.gender !== student.gender);
                if (differentGenderExists) {
                }
            } else if (existingStudentsInRoom.length > 0 && existingStudentsInRoom[0].gender !== student.gender && room.capacity > 1) {
            }
        }


        student.room = room._id;
        room.currentOccupancy = (room.currentOccupancy || 0) + 1; // Increment occupancy
        room.status = room.currentOccupancy < room.capacity ? 'available' : 'occupied'; // Update room status

        await student.save();
        await room.save();

        res.json({ msg: `Student ${student.name} allocated to room ${room.roomNumber}`, student, room });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.delete('/room/:roomId/student/:studentId', protect, authorize('admin'), async (req, res) => {
    try {
        const room = await Room.findById(req.params.roomId);
        const student = await Student.findById(req.params.studentId);

        if (!room) {
            return res.status(404).json({ msg: 'Room not found' });
        }
        if (!student) {
            return res.status(404).json({ msg: 'Student not found' });
        }

        if (!student.room || student.room.toString() !== room._id.toString()) {
            return res.status(400).json({ msg: 'Student is not allocated to this room.' });
        }

        student.room = null; 
        room.currentOccupancy = Math.max(0, (room.currentOccupancy || 0) - 1); 
        room.status = room.currentOccupancy < room.capacity ? 'available' : 'occupied'; 

        await student.save();
        await room.save();

        res.json({ msg: `Student ${student.name} deallocated from room ${room.roomNumber}`, student, room });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.get('/room-details/:roomId', protect, authorize('admin'), async (req, res) => {
    try {
        const room = await Room.findById(req.params.roomId);
        if (!room) {
            return res.status(404).json({ msg: 'Room not found' });
        }

        const allocatedStudents = await Student.find({ room: room._id }).select('-room'); 

        res.json({ room, allocatedStudents });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
