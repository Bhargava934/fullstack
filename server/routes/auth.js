import express from 'express';
import bcrypt from 'bcryptjs';
import pool from '../db.js';
import { requireAuth, attachUser } from '../middleware/authMiddleware.js';

const router = express.Router();

// POST /api/auth/register (students only)
router.post('/register', async (req, res) => {
    try {
        const { full_name, email, password } = req.body;
        if (!full_name || !email || !password) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Check if email exists
        const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert new user
        const [result] = await pool.query(
            'INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)',
            [full_name, email, hashedPassword, 'student']
        );

        res.status(201).json({ message: 'Registration successful. Please log in.' });
    } catch (err) {
        console.error('Registration error:', err);
        res.status(500).json({
            error: 'Server error during registration',
            details: err.message
        });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Store user in session
        const sessionUser = {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            role: user.role
        };
        req.session.user = sessionUser;

        res.json({ message: 'Login successful', user: sessionUser });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({
            error: 'Server error during login',
            details: err.message
        });
    }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ error: 'Could not log out' });
        }
        res.clearCookie('connect.sid');
        res.json({ message: 'Logout successful' });
    });
});

// GET /api/auth/me
router.get('/me', attachUser, (req, res) => {
    if (req.user) {
        res.json({ user: req.user });
    } else {
        res.status(401).json({ error: 'Not logged in' });
    }
});

export default router;
