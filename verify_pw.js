import bcrypt from 'bcryptjs';
import pool from './server/db.js';

async function verify() {
    console.log('Fetching users...');
    const [users] = await pool.query('SELECT email, password FROM users');
    for (let u of users) {
        console.log(`\nEmail: ${u.email}`);
        console.log(`Hash in DB: ${u.password}`);

        const pw = u.email === 'newadmin@quiz.com' ? 'Password123' : 'Admin@123';
        const isMatch = await bcrypt.compare(pw, u.password);
        console.log(`Matches '${pw}': ${isMatch}`);

        if (!isMatch) {
            // Re-hash and update
            console.log('Re-hashing password...');
            const salt = await bcrypt.genSalt(10);
            const newHash = await bcrypt.hash(pw, salt);
            console.log(`New Hash: ${newHash}`);
            await pool.query('UPDATE users SET password = ? WHERE email = ?', [newHash, u.email]);
            console.log('Database updated successfully.');
        }
    }
    process.exit(0);
}

verify();
