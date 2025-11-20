const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
    rollNumber: {
        type: String,
        required: [true, 'Roll number is required'],
        unique: true,
        trim: true
    },
    name: {
        type: String,
        required: [true, 'Student name is required'],
        trim: true
    },
    gender: {
        type: String,
        enum: ['Male', 'Female'],
        required: [true, 'Gender (Male/Female) is required']
    },
    dob: {
        type: Date,
        required: [true, 'Date of birth is required']
    },
    contactNo: {
        type: String,
        trim: true,
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
    },
    address: {
        type: String,
        trim: true
    },
    room: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Room',
        default: null 
    },
    isAllocated: {
        type: Boolean,
        default: false 
    }
}, { timestamps: true }); 

module.exports = mongoose.model('Student', StudentSchema);
