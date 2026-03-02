import express from 'express';
import pool from '../db.js';
import { generateCertificatePDF } from '../services/pdfGenerator.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/certificates/:attemptId 
router.get('/:attemptId', requireAuth, async (req, res) => {
    try {
        const [results] = await pool.query(`
            SELECT c.certificate_number, c.issued_at, a.score, a.user_id, q.title as quiz_title, u.full_name
            FROM certificates c
            JOIN attempts a ON c.attempt_id = a.id
            JOIN quizzes q ON a.quiz_id = q.id
            JOIN users u ON a.user_id = u.id
            WHERE c.attempt_id = ?
        `, [req.params.attemptId]);

        if (results.length === 0) {
            return res.status(404).json({ error: 'Certificate not found' });
        }

        const certData = results[0];

        // Authorization: only the owner or an admin/instructor
        if (req.user.role === 'student' && certData.user_id !== req.user.id) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        generateCertificatePDF(certData, res);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to generate certificate document' });
    }
});

// GET /api/certificates/verify/:certificateNumber (Public)
router.get('/verify/:certificateNumber', async (req, res) => {
    try {
        const [results] = await pool.query(`
            SELECT c.certificate_number, c.issued_at, a.score, q.title as quiz_title, u.full_name
            FROM certificates c
            JOIN attempts a ON c.attempt_id = a.id
            JOIN quizzes q ON a.quiz_id = q.id
            JOIN users u ON a.user_id = u.id
            WHERE c.certificate_number = ?
        `, [req.params.certificateNumber]);

        if (results.length === 0) {
            return res.status(404).json({ error: 'Certificate not found' });
        }

        res.json({
            valid: true,
            certificate: results[0]
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

export default router;
