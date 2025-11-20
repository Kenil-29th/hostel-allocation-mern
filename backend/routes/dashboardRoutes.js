const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const Student = require('../models/Student');
const { protect } = require('../middleware/authMiddleware'); 

router.get('/summary', protect, async (req, res) => { 
    try {
        const totalRooms = await Room.countDocuments();

        const pipelineTotalCapacity = [
            { $group: { _id: null, totalCapacity: { $sum: '$capacity' } } }
        ];
        const totalCapacityResult = await Room.aggregate(pipelineTotalCapacity);
        const totalCapacity = totalCapacityResult.length > 0 ? totalCapacityResult[0].totalCapacity : 0;

        const occupiedRoomsCount = await Room.countDocuments({ isAvailable: false });
        const availableRoomsCount = await Room.countDocuments({ isAvailable: true });

        const pipelineTotalOccupancy = [
            { $group: { _id: null, totalOccupancy: { $sum: '$currentOccupancy' } } }
        ];
        const totalOccupancyResult = await Room.aggregate(pipelineTotalOccupancy);
        const totalOccupancy = totalOccupancyResult.length > 0 ? totalOccupancyResult[0].totalOccupancy : 0;

        const totalStudents = await Student.countDocuments();
        const allocatedStudentsCount = await Student.countDocuments({ isAllocated: true });
        const unallocatedStudentsCount = await Student.countDocuments({ isAllocated: false });

        const roomsByGender = await Room.aggregate([
            { $group: { _id: '$genderType', count: { $sum: 1 }, capacity: { $sum: '$capacity' } } },
            { $project: { _id: 0, genderType: '$_id', count: 1, capacity: 1 } } 
        ]);

        const studentsByGender = await Student.aggregate([
            { $group: { _id: '$gender', count: { $sum: 1 } } },
            { $project: { _id: 0, gender: '$_id', count: 1 } } 
        ]);

        res.json({
            totalRooms,
            totalCapacity,
            currentTotalOccupancy: totalOccupancy,
            occupiedRoomsCount,
            availableRoomsCount,
            totalStudents,
            allocatedStudentsCount,
            unallocatedStudentsCount,
            roomsByGender,
            studentsByGender
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error during dashboard summary fetch.');
    }
});

module.exports = router;
