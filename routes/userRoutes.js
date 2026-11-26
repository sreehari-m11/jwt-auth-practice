import express from 'express';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import authMiddleware from '../middleware/authMiddleware.js';

dotenv.config();
const router = express.Router();

//register
router.post('/register', async (req, res) => {
    try {

        const { name, email, password } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            })
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({
            name,
            email,
            password: hashedPassword
        });

        await user.save()

        res.status(201).json({
            message: "Registration successful",
            user
        })

    } catch (err) {
        res.status(500).json({
            message: err.message
        })
    }
})

//login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            })
        }

        const hashedPassword = user.password;

        const isMatch = await bcrypt.compare(
            password,
            hashedPassword
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            })
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
        );

        res.json({
            message: "Login successful",
            token
        })
    } catch (e) {
        res.status(500).json({
            message: error.message
        })
    }
})


//protected route
router.get('/profile', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(401).json({
                message: "User not found"
            })
        }
        res.json({
            message: "User fetched successfuly",
            user
        })
    } catch (err) {
        res.status(500).json({
            message: err.message
        })
    }
})

export default router;