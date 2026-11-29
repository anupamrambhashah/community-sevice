
const Student = require("../models/Student");
const mongoose = require("mongoose");

const isValidStudentId = (id) => mongoose.isObjectIdOrHexString(id);

// Get all students
const getStudents = async (req, res) => {
    try {
        const students = await Student.find();

        res.status(200).json({
            success: true,
            count: students.length,
            students
        });
    } catch (error) {
        console.error("Failed to fetch students:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch students"
        });
    }
};

// Get one student
const getStudent = async (req, res) => {
    if (!isValidStudentId(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid student ID"
        });
    }

    try {
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        return res.status(200).json({ success: true, student });
    } catch (error) {
        console.error("Failed to fetch student:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch student"
        });
    }
};

// Add a new student
const addStudent = async (req, res) => {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        return res.status(400).json({
            success: false,
            message: "Student data must be provided as a JSON object"
        });
    }

    try {
        const { name, age, className, marks, status, goalMarks } = req.body;

        const student = await Student.create({
            name,
            age,
            className,
            marks,
            goalMarks,
            status
        });

        res.status(201).json({
            success: true,
            message: "Student added successfully",
            student
        });
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Failed to add student:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to add student"
        });
    }
};

// Update student fields, including attendance status
const updateStudent = async (req, res) => {
    if (!isValidStudentId(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid student ID"
        });
    }

    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        return res.status(400).json({
            success: false,
            message: "Student updates must be provided as a JSON object"
        });
    }

    const allowedFields = ["name", "age", "className", "marks", "goalMarks", "status"];
    const updates = Object.fromEntries(
        Object.entries(req.body).filter(([field]) => allowedFields.includes(field))
    );

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({
            success: false,
            message: "Provide at least one valid student field to update"
        });
    }

    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Student updated successfully",
            student
        });
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Failed to update student:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update student"
        });
    }
};

// Delete a student
const deleteStudent = async (req, res) => {
    if (!isValidStudentId(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid student ID"
        });
    }

    try {
        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Student deleted successfully"
        });
    } catch (error) {
        console.error("Failed to delete student:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to delete student"
        });
    }
};

module.exports = {
    getStudents,
    getStudent,
    addStudent,
    updateStudent,
    deleteStudent
};
