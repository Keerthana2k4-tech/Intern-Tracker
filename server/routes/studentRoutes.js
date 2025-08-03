const express = require('express');
const router = express.Router();
const Student = require('../models/Student'); // Ensure correct model path

// Route to fetch all students
router.get('/', async (req, res) => {
    try {
        const students = await Student.find();
        res.json(students);
    } catch (error) {
        console.error("Error fetching students:", error);
        res.status(500).json({ message: "Server Error" });
    }
});

module.exports = router;
