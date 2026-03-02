import express from 'express';
import { Parser } from 'json2csv';
import pool from '../db.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// POST /api/attempts/:quizId
router.post('/:quizId', requireAuth, async (req, res) => {
    try {
        const quizId = req.params.quizId;
        const { answers } = req.body; // { questionId: selectedOptionId }

        const [quizzes] = await pool.query('SELECT passing_score FROM quizzes WHERE id = ?', [quizId]);
        if (quizzes.length === 0) return res.status(404).json({ error: 'Quiz not found' });
        const quiz = quizzes[0];

        const [questions] = await pool.query('SELECT id FROM questions WHERE quiz_id = ?', [quizId]);
        let correctCount = 0;
        const totalQuestions = questions.length;

        for (let q of questions) {
            const selectedOptionId = answers[q.id];
            if (selectedOptionId) {
                const [opts] = await pool.query('SELECT is_correct FROM options WHERE id = ? AND question_id = ?', [selectedOptionId, q.id]);
                if (opts.length > 0 && opts[0].is_correct) {
                    correctCount++;
                }
            }
        }

        const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
        const passed = score >= quiz.passing_score;

        const [result] = await pool.query(
            'INSERT INTO attempts (quiz_id, user_id, score, passed) VALUES (?, ?, ?, ?)',
            [quizId, req.user.id, score, passed ? 1 : 0]
        );
        const attemptId = result.insertId;

        let certificateId = null;
        let certificateNumber = null;
        if (passed) {
            const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
            certificateNumber = `CERT-${dateStr}-${req.user.id}-${attemptId}`;
            const [certResult] = await pool.query(
                'INSERT INTO certificates (attempt_id, certificate_number) VALUES (?, ?)',
                [attemptId, certificateNumber]
            );
            certificateId = certResult.insertId;
        }

        res.json({
            message: 'Quiz submitted',
            score,
            passed,
            attemptId,
            certificateNumber
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to submit attempt' });
    }
});

// GET /api/attempts/my
router.get('/my', requireAuth, async (req, res) => {
    try {
        const [attempts] = await pool.query(`
            SELECT a.id, a.score, a.passed, a.attempted_at, q.title as quiz_title, c.certificate_number 
            FROM attempts a
            JOIN quizzes q ON a.quiz_id = q.id
            LEFT JOIN certificates c ON c.attempt_id = a.id
            WHERE a.user_id = ?
            ORDER BY a.attempted_at DESC
        `, [req.user.id]);
        res.json(attempts);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch attempts' });
    }
});

// GET /api/attempts/quiz/:quizId
router.get('/quiz/:quizId', requireAuth, requireRole('admin', 'instructor'), async (req, res) => {
    try {
        const quizId = req.params.quizId;

        if (req.user.role === 'instructor') {
            const [q] = await pool.query('SELECT created_by FROM quizzes WHERE id = ?', [quizId]);
            if (q.length === 0 || q[0].created_by !== req.user.id) {
                return res.status(403).json({ error: 'Not authorized' });
            }
        }

        const [attempts] = await pool.query(`
            SELECT a.id, a.score, a.passed, a.attempted_at, u.full_name, u.email, c.certificate_number 
            FROM attempts a
            JOIN users u ON a.user_id = u.id
            LEFT JOIN certificates c ON c.attempt_id = a.id
            WHERE a.quiz_id = ?
            ORDER BY a.attempted_at DESC
        `, [quizId]);

        if (req.query.export === 'csv') {
            if (attempts.length === 0) return res.status(404).send('No data to export');
            const json2csvParser = new Parser();
            const csv = json2csvParser.parse(attempts);
            res.header('Content-Type', 'text/csv');
            res.attachment(`quiz_${quizId}_attempts.csv`);
            return res.send(csv);
        }

        res.json(attempts);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch attempts' });
    }
});

export default router;
