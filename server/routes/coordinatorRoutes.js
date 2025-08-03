const express = require('express');
const router = express.Router();
const Coordinator = require('../models/Coordinator');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const JWT_SECRET = 'your_jwt_secret_key';

router.post('/register', async (req, res) => {
    try {
        const hashedPassword = await bcrypt.hash(req.body.password, 10);
        const coordinator = new Coordinator({
            email: req.body.email,
            password: hashedPassword
        });
        await coordinator.save();
        const token = jwt.sign({ _id: coordinator._id, role: 'coordinator' }, JWT_SECRET);
        res.status(201).json({ coordinator, token });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.post('/login', async (req, res) => {
    try {
        const coordinator = await Coordinator.findOne({ email: req.body.email });
        if (!coordinator || !(await bcrypt.compare(req.body.password, coordinator.password))) {
            throw new Error('Invalid credentials');
        }
        const token = jwt.sign({ _id: coordinator._id, role: 'coordinator' }, JWT_SECRET);
        res.json({ coordinator, token });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
