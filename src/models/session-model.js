import { pool } from '../config/db.js';

export async function create(userId, tokenHash, days) {
    await pool.query(
        'INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))',
        [userId, tokenHash, days]
    );
}