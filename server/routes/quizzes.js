import express from 'express';
import multer from 'multer';
import path from 'path';
import pool from '../db.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Multer setup for image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'server/uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// GET /api/quizzes (published quizzes public)
router.get('/', async (req, res) => {
    try {
        const [quizzes] = await pool.query(`
            SELECT q.id, q.title, q.description, q.time_limit, q.passing_score, q.created_at, u.full_name as created_by_name
            FROM quizzes q
            JOIN users u ON q.created_by = u.id
            WHERE q.is_published = TRUE
        `);
        res.json(quizzes);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch quizzes' });
    }
});

// GET /api/quizzes/my (Instructor/admin quizzes)
router.get('/my', requireAuth, requireRole('admin', 'instructor'), async (req, res) => {
    try {
        let query = `
            SELECT q.*, 
                   (SELECT COUNT(*) FROM questions WHERE quiz_id = q.id) as question_count
            FROM quizzes q
        `;
        const params = [];

        if (req.user.role === 'instructor') {
            query += ' WHERE q.created_by = ?';
            params.push(req.user.id);
        }

        const [quizzes] = await pool.query(query, params);
        res.json(quizzes);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch your quizzes' });
    }
});

// GET /api/quizzes/:id (full quiz with questions/options)
router.get('/:id', async (req, res) => {
    try {
        const [quizzes] = await pool.query('SELECT * FROM quizzes WHERE id = ?', [req.params.id]);
        if (quizzes.length === 0) return res.status(404).json({ error: 'Quiz not found' });

        const quiz = quizzes[0];

        // Fetch questions
        const [questions] = await pool.query('SELECT * FROM questions WHERE quiz_id = ?', [quiz.id]);

        // Fetch options
        for (let q of questions) {
            const [options] = await pool.query('SELECT id, option_text, is_correct FROM options WHERE question_id = ?', [q.id]);
            q.options = options;
        }

        quiz.questions = questions;
        res.json(quiz);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch quiz' });
    }
});

// POST /api/quizzes
router.post('/', requireAuth, requireRole('admin', 'instructor'), async (req, res) => {
    try {
        const { title, description, time_limit, passing_score, is_published } = req.body;

        const [result] = await pool.query(
            'INSERT INTO quizzes (title, description, time_limit, passing_score, created_by, is_published) VALUES (?, ?, ?, ?, ?, ?)',
            [title, description, time_limit || 30, passing_score || 60, req.user.id, is_published ? 1 : 0]
        );
        res.status(201).json({ id: result.insertId, message: 'Quiz created' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create quiz' });
    }
});

// POST /api/quizzes/:id/questions
router.post('/:id/questions', requireAuth, requireRole('admin', 'instructor'), upload.single('image'), async (req, res) => {
    const conn = await pool.getConnection();
    try {
        const quizId = req.params.id;
        const { question_text, options } = req.body;

        const image_url = req.file ? `/uploads/${req.file.filename}` : null;

        await conn.beginTransaction();

        if (req.user.role !== 'admin') {
            const [q] = await conn.query('SELECT created_by FROM quizzes WHERE id = ?', [quizId]);
            if (q.length === 0 || q[0].created_by !== req.user.id) {
                await conn.rollback();
                return res.status(403).json({ error: 'Not authorized to modify this quiz' });
            }
        }

        const [qRes] = await conn.query(
            'INSERT INTO questions (quiz_id, question_text, image_url) VALUES (?, ?, ?)',
            [quizId, question_text, image_url]
        );
        const questionId = qRes.insertId;

        let parsedOptions = options;
        if (typeof options === 'string') {
            parsedOptions = JSON.parse(options);
        }

        if (parsedOptions && parsedOptions.length > 0) {
            for (let opt of parsedOptions) {
                await conn.query(
                    'INSERT INTO options (question_id, option_text, is_correct) VALUES (?, ?, ?)',
                    [questionId, opt.option_text, opt.is_correct ? 1 : 0]
                );
            }
        }

        await conn.commit();
        res.status(201).json({ message: 'Question added successfully' });
    } catch (err) {
        await conn.rollback();
        console.error(err);
        res.status(500).json({ error: 'Failed to add question' });
    } finally {
        conn.release();
    }
});

// PATCH /api/quizzes/:id/publish
router.patch('/:id/publish', requireAuth, requireRole('admin', 'instructor'), async (req, res) => {
    try {
        const { is_published } = req.body;
        await pool.query('UPDATE quizzes SET is_published = ? WHERE id = ?', [is_published ? 1 : 0, req.params.id]);
        res.json({ message: 'Publish status updated' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update publish status' });
    }
});

// DELETE /api/quizzes/:id
router.delete('/:id', requireAuth, requireRole('admin'), async (req, res) => {
    try {
        await pool.query('DELETE FROM quizzes WHERE id = ?', [req.params.id]);
        res.json({ message: 'Quiz deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete quiz' });
    }
});

export default router;
