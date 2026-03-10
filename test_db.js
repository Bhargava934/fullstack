import pool from './server/db.js';

async function test() {
    try {
        const [tables] = await pool.query('SHOW TABLES');
        console.log('Tables in database:', tables);

        const [users] = await pool.query('DESCRIBE users');
        console.log('Users table structure:', users);

        process.exit(0);
    } catch (err) {
        console.error('Test failed:', err.message);
        process.exit(1);
    }
}

test();
