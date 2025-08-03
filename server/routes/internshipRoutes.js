const express = require('express');
const Internship = require('../models/Internship');
const Coordinator = require('../models/Coordinator');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your_secret_key';

// ✅ Middleware for coordinator authentication
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: Token missing or invalid format' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    const coordinator = await Coordinator.findById(decoded._id);
    if (!coordinator) return res.status(401).json({ error: 'Unauthorized: Coordinator not found' });

    req.user = coordinator;
    next();
  } catch (error) {
    console.error('JWT Verification Error:', error.message);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired token' });
  }
};

// ✅ Fetch available batch years
router.get('/batches', authMiddleware, async (req, res) => {
  try {
    const batches = await Internship.distinct('batch');
    res.json(batches.length ? batches : []);
  } catch (error) {
    console.error('Error fetching batch years:', error.message);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// ✅ Fetch CDC internships for a selected batch and duration
router.get('/internships/cdc/:batchYear', authMiddleware, async (req, res) => {
  try {
    const { batchYear } = req.params;
    const { duration } = req.query;

    if (!duration) {
      return res.status(400).json({ error: 'Duration is required' });
    }

    const internships = await Internship.find({ 
      batch: batchYear.trim(), 
      obtainedThroughCDC: true,
      duration: duration.trim() 
    }).lean();

    res.json(internships.length ? internships : []);
  } catch (error) {
    console.error(`Error fetching CDC internships for batch ${batchYear}:`, error.message);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// ✅ Fetch Abroad internships for a selected batch and duration
router.get('/internships/abroad/:batchYear', authMiddleware, async (req, res) => {
  try {
    const { batchYear } = req.params;
    const { duration } = req.query;

    if (!duration) {
      return res.status(400).json({ error: 'Duration is required' });
    }

    const internships = await Internship.find({ 
      batch: batchYear.trim(), 
      internshipAbroad: true,
      duration: duration.trim()
    }).lean();

    res.json(internships.length ? internships : []);
  } catch (error) {
    console.error(`Error fetching Abroad internships for batch ${batchYear}:`, error.message);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
