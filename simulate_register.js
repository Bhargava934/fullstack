import pool from './server/db.js';
import bcrypt from 'bcryptjs';

async function testRegister() {
    try {
        const full_name = 'Test User';
        const email = 'test' + Date.now() + '@example.com';
        const password = 'Password@123';
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        console.log('Attempting to insert user:', email);
        const [result] = await pool.query(
            'INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)',
            [full_name, email, hashedPassword, 'student']
        );
        console.log('Insert successful, result:', result);
        process.exit(0);
    } catch (err) {
        console.error('Registration failed with error:', err);
        process.exit(1);
    }
}

testRegister();
