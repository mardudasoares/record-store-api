import { pool } from '../config/db.js';

function toGenre(row) {
    return { id: row.id, name: row.name };
}

export async function findAll() {
    const [rows] = await pool.query('SELECT id, name FROM genres ORDER BY name');
    return rows.map(toGenre);
}

export async function findById(id) {
    const [rows] = await pool.query('SELECT id, name FROM genres WHERE id = ?', [id]);
    return rows[0] ? toGenre(rows[0]) : undefined;
}

export async function create({ name }) {
    const [result] = await pool.query('INSERT INTO genres (name) VALUES (?)', [name]);
    return findById(result.insertId);
}