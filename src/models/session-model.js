import { pool } from '../config/db.js';

export async function create(userId, tokenHash, days) {
    await pool.query(
        'INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))',
        [userId, tokenHash, days]
    );
}
export async function remove(tokenHash) {
    await pool.query('DELETE FROM sessions WHERE token_hash = ?', [tokenHash]);
}