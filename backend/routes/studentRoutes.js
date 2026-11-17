
const express = require("express");

const router = express.Router();

const {
    getStudents,
    getStudent,
    addStudent,
    updateStudent,
    deleteStudent
} = require("../controllers/studentController");

// GET: Fetch all students
router.get("/", getStudents);
router.get("/:id", getStudent);

// POST: Add a new student
router.post("/", addStudent);
router.put("/:id", updateStudent);
router.patch("/:id", updateStudent);
router.delete("/:id", deleteStudent);

module.exports = router;
