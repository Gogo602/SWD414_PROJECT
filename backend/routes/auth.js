import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

// 1. REGISTER ROUTE (Remove 'protect' from here)
router.post('/register', async (req, res) => {
    const { username, email, password } = req.body;
    try {
        if (!username || !email || !password) {
            return res.status(400).json({ message: "Please fill all fields" });
        }

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: "User Already exists" });
        }

        const user = await User.create({ username, email, password });
        
        // the helper function 
        const token = generateToken(user._id);
        
        res.status(201).json({
            id: user._id,
            username: user.username,
            email: user.email,
            token,
        });
    } catch (error) {
        console.error(error); 
        res.status(500).json({ message: "Server error", detail: error.message });
    }
});

// 2. LOGIN ROUTE (Remove 'protect' from here)
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        if (!email || !password) {
            return res.status(400).json({ message: "Please fill all fields" });
        }

        const user = await User.findOne({ email });
        
        if (!user || !(await user.matchPassword(password))) {
             return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = generateToken(user._id);
        res.status(200).json({
            id: user._id,
            username: user.username,
            email: user.email,
            token,
        });
    } catch (error) {
         res.status(500).json({ message: "Server error", detail: error.message });
    }
});

// 3. ME ROUTE (Only this one uses 'protect')
router.get('/me', protect, async (req, res) => {
    res.status(200).json(req.user);
});

// 4. TOKEN GENERATOR
const generateToken = (id) => {
    return jwt.sign({ id: id.toString() }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

export default router;