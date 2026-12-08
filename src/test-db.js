import { pool } from './config/db.js';

const [rows] = await pool.query('SELECT * FROM albums');

console.log(rows);

await pool.end();