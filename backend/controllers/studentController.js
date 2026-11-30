
const Student = require("../models/Student");
const mongoose = require("mongoose");

const isValidStudentId = (id) => mongoose.isObjectIdOrHexString(id);
const studentFields = ["name", "age", "className", "marks", "goalMarks", "status"];

const validationMessage = (error) => {
    const field = error.path || "student field";

    if (error.kind === "required") return `${field} is required`;
    if (error.kind === "min") return `${field} is below the allowed minimum`;
    if (error.kind === "max") return `${field} is above the allowed maximum`;
    if (error.kind === "minlength") return `${field} is too short`;
    if (error.kind === "maxlength") return `${field} is too long`;
    if (error.kind === "enum") return `${field} has an unsupported value`;
    if (error.name === "CastError") return `${field} has an invalid value`;
    if (field === "age") return "Age must be a whole number";
    if (field === "goalMarks") return "Goal marks must be a finite number";
    return `${field} is invalid`;
};

const sendValidationError = (res, error) => {
    const invalidFields = error.errors
        ? Object.values(error.errors)
        : [error];

    return res.status(400).json({
        success: false,
        message: "Student data failed validation",
        errors: invalidFields.map((fieldError) => ({
            field: fieldError.path || "student",
            message: validationMessage(fieldError)
        }))
    });
};

const logDatabaseError = (operation, error) => {
    const name = error && error.name ? error.name : "Error";
    const code = error && error.code ? `, code ${error.code}` : "";
    console.error(`${operation} failed (${name}${code})`);
};

const handleControllerError = (res, error, operation, failureMessage) => {
    if (error.name === "ValidationError" || error.name === "CastError") {
        return sendValidationError(res, error);
    }

    logDatabaseError(operation, error);
    return res.status(500).json({
        success: false,
        message: failureMessage
    });
};

// Get all students
const getStudents = async (req, res) => {
    try {
        const students = await Student.find();

        return res.status(200).json({
            success: true,
            count: students.length,
            students
        });
    } catch (error) {
        return handleControllerError(res, error, "Fetching students", "Failed to fetch students");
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
        return handleControllerError(res, error, "Fetching a student", "Failed to fetch student");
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

        return res.status(201).json({
            success: true,
            message: "Student added successfully",
            student
        });
    } catch (error) {
        return handleControllerError(res, error, "Adding a student", "Failed to add student");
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

    const updates = Object.fromEntries(
        Object.entries(req.body).filter(([field]) => studentFields.includes(field))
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
        return handleControllerError(res, error, "Updating a student", "Failed to update student");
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
        return handleControllerError(res, error, "Deleting a student", "Failed to delete student");
    }
};

module.exports = {
    getStudents,
    getStudent,
    addStudent,
    updateStudent,
    deleteStudent
};
