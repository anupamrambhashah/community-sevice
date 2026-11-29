const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 100
    },
    age: {
        type: Number,
        required: true,
        min: 1,
        validate: {
            validator: Number.isInteger,
            message: "Age must be a whole number"
        }
    },
    className: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 100
    },
    marks: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    },
    goalMarks: {
        type: Number,
        min: 0,
        max: 100,
        validate: {
            validator: (value) => value === undefined || value === null || Number.isFinite(value),
            message: "Goal marks must be a number"
        }
    },
    status: {
        type: String,
        enum: ["Present", "Absent"],
        required: true
    }
}, {
    timestamps: true
});

const Student = mongoose.model("Student", studentSchema);

module.exports = Student;