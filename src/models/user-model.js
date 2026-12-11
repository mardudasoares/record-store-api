import { pool } from '../config/db.js';

function toUser(row) {
    return {
        id: row.id,
        name: row.name,
        email: row.email,
        role: row.role,
        createdAt: row.created_at,
    };
}

export async function findById(id) {
    const [rows] = await pool.query(
        'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
        [id]
    );
    return rows[0] ? toUser(rows[0]) : undefined;
}

export async function create({ name, email, passwordHash }) {
    const [result] = await pool.query(
        'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
        [name, email, passwordHash]
    );
    return findById(result.insertId);
}

export async function findCredentialsByEmail(email) {
    const [rows] = await pool.query(
        'SELECT id, name, email, role, created_at, password_hash FROM users WHERE email = ?',
        [email]
    );

    if (!rows[0]) {
        return undefined;
    }

    return { user: toUser(rows[0]), passwordHash: rows[0].password_hash };
}

export async function findByTokenHash(tokenHash) {
    const [rows] = await pool.query(
        `SELECT u.id, u.name, u.email, u.role, u.created_at
         FROM sessions s
         INNER JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ? AND s.expires_at > NOW()`,
        [tokenHash]
    );

    return rows[0] ? toUser(rows[0]) : undefined;
}