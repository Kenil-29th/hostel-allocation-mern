const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
    roomNumber: {
        type: String,
        required: [true, 'Room number is required'],
        unique: true,
        trim: true
    },
    capacity: {
        type: Number,
        required: [true, 'Capacity is required'],
        min: [1, 'Room capacity must be at least 1']
    },
    currentOccupancy: {
        type: Number,
        default: 0,
        min: [0, 'Current occupancy cannot be negative']
    },
    isAvailable: {
        type: Boolean,
        default: true 
    },
    genderType: {
        type: String,
        enum: ['Male', 'Female', 'Mixed'],
        required: [true, 'Gender type (Male/Female/Mixed) is required']
    },
    amenities: {
        type: [String],
        default: []
    },
    allocatedStudents: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Student'
        }
    ]
}, { timestamps: true }); 
RoomSchema.pre('save', function(next) {
    this.isAvailable = this.currentOccupancy < this.capacity;
    next();
});

RoomSchema.methods.canAccommodate = function() {
    return this.currentOccupancy < this.capacity;
};

module.exports = mongoose.model('Room', RoomSchema);
