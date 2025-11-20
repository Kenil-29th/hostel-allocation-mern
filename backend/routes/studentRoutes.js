const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Room = require('../models/Room'); 
const { protect, authorize } = require('../middleware/authMiddleware'); 

router.get('/', protect, async (req, res) => { 
    try {
        const { name, rollNumber, gender, isAllocated } = req.query; 
        const filter = {};

        if (name) {
            filter.name = { $regex: name, $options: 'i' }; 
        }
        if (rollNumber) {
            filter.rollNumber = { $regex: rollNumber, $options: 'i' };
        }
        if (gender) {
            filter.gender = gender;
        }
        if (isAllocated !== undefined) { 
            filter.isAllocated = isAllocated === 'true'; 
        }

        const students = await Student.find(filter).populate('room').sort({ rollNumber: 1 });
        res.json(students);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.get('/:id', protect, async (req, res) => {
    try {
        const student = await Student.findById(req.params.id).populate('room');
        if (!student) {
            return res.status(404).json({ msg: 'Student not found.' });
        }
        res.json(student);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(400).json({ msg: 'Invalid Student ID format.' });
        }
        res.status(500).send('Server Error');
    }
});

router.post('/', protect, authorize('admin'), async (req, res) => { 
    const { rollNumber, name, gender, dob, contactNo, email, address } = req.body;

    if (!rollNumber || !name || !gender || !dob || !email) {
        return res.status(400).json({ msg: 'Please enter all required fields: Roll Number, Name, Gender, DOB, Email.' });
    }
    if (!/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
        return res.status(400).json({ msg: 'Please enter a valid email address.' });
    }

    try {
        let student = await Student.findOne({ $or: [{ rollNumber }, { email }] });
        if (student) {
            return res.status(400).json({ msg: 'A student with this roll number or email already exists.' });
        }

        student = new Student({
            rollNumber,
            name,
            gender,
            dob,
            contactNo,
            email,
            address
        });

        await student.save();
        res.status(201).json(student); 
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.put('/:id', protect, authorize('admin'), async (req, res) => { 
    const { name, gender, dob, contactNo, email, address } = req.body;

    const studentFields = {};
    if (name) studentFields.name = name;
    if (gender) studentFields.gender = gender;
    if (dob) studentFields.dob = dob;
    if (contactNo) studentFields.contactNo = contactNo;
    if (email) studentFields.email = email;
    if (address) studentFields.address = address;

    try {
        let student = await Student.findById(req.params.id);
        if (!student) return res.status(404).json({ msg: 'Student not found.' });

        if (email && email !== student.email) {
            const existingEmailStudent = await Student.findOne({ email });
            if (existingEmailStudent && existingEmailStudent._id.toString() !== req.params.id) {
                return res.status(400).json({ msg: 'Email already in use by another student.' });
            }
        }

        student = await Student.findByIdAndUpdate(
            req.params.id,
            { $set: studentFields }, 
            { new: true, runValidators: true }
        );

        res.json(student); 
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(400).json({ msg: 'Invalid Student ID format.' });
        }
        res.status(500).send('Server Error');
    }
});

router.delete('/:id', protect, authorize('admin'), async (req, res) => { 
    try {
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).json({ msg: 'Student not found.' });
        }

        if (student.isAllocated && student.room) {
            const room = await Room.findById(student.room);
            if (room) {
                room.allocatedStudents = room.allocatedStudents.filter(
                    (studentId) => studentId.toString() !== req.params.id
                );
                room.currentOccupancy--; 
                room.isAvailable = room.currentOccupancy < room.capacity; 
                await room.save(); 
            }
        }

        await Student.deleteOne({ _id: req.params.id });
        res.json({ msg: 'Student removed successfully.' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(400).json({ msg: 'Invalid Student ID format.' });
        }
        res.status(500).send('Server Error');
    }
});


router.post('/allocate', protect, authorize('admin'), async (req, res) => { 
    const { studentId, roomId } = req.body;

    if (!studentId || !roomId) {
        return res.status(400).json({ msg: 'Student ID and Room ID are required for allocation.' });
    }

    try {
        const student = await Student.findById(studentId);
        const room = await Room.findById(roomId);

        if (!student) {
            return res.status(404).json({ msg: 'Student not found for allocation.' });
        }
        if (!room) {
            return res.status(404).json({ msg: 'Room not found for allocation.' });
        }

        if (student.isAllocated) {
            return res.status(400).json({ msg: `Student ${student.name} is already allocated to Room ${student.room ? student.room.roomNumber : 'Unknown'}. Please deallocate them first.` });
        }

        if (room.currentOccupancy >= room.capacity) {
            return res.status(400).json({ msg: `Room ${room.roomNumber} is already full.` });
        }

        if (room.genderType !== 'Mixed' && room.genderType !== student.gender) {
            return res.status(400).json({ msg: `Cannot allocate a ${student.gender} student to a ${room.genderType} room.` });
        }

        if (room.currentOccupancy > 0 && room.genderType !== 'Mixed') {
            const existingStudentsInRoom = await Student.find({ _id: { $in: room.allocatedStudents } });
            if (existingStudentsInRoom.length > 0 && existingStudentsInRoom[0].gender !== student.gender) {
                 return res.status(400).json({ msg: `Cannot allocate a ${student.gender} student to Room ${room.roomNumber} which already has ${existingStudentsInRoom[0].gender} students. Rooms are designated for a single gender unless 'Mixed'.` });
            }
        }


        student.room = room._id;
        student.isAllocated = true;
        await student.save();

        room.allocatedStudents.push(student._id);
        room.currentOccupancy++;
        room.isAvailable = room.currentOccupancy < room.capacity; 
        await room.save();

        res.status(200).json({ msg: `Student ${student.name} successfully allocated to Room ${room.roomNumber}.`, student, room });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error during allocation.');
    }
});

router.post('/deallocate', protect, authorize('admin'), async (req, res) => { 
    const { studentId } = req.body;

    if (!studentId) {
        return res.status(400).json({ msg: 'Student ID is required for deallocation.' });
    }

    try {
        const student = await Student.findById(studentId);
        if (!student) {
            return res.status(404).json({ msg: 'Student not found for deallocation.' });
        }
        if (!student.isAllocated || !student.room) {
            return res.status(400).json({ msg: `Student ${student.name} is not currently allocated to any room.` });
        }

        const room = await Room.findById(student.room);
        if (!room) {
            console.warn(`Deallocation Warning: Room ID ${student.room} not found for student ${student.name}. Deallocating student anyway.`);
        } else {
            room.allocatedStudents = room.allocatedStudents.filter(
                (id) => id.toString() !== studentId 
            );
            room.currentOccupancy = Math.max(0, room.currentOccupancy - 1); 
            room.isAvailable = room.currentOccupancy < room.capacity; 
            await room.save(); 
        }

        student.room = null;
        student.isAllocated = false;
        await student.save(); 

        res.status(200).json({ msg: `Student ${student.name} successfully deallocated.`, student, room });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error during deallocation.');
    }
});


module.exports = router;
