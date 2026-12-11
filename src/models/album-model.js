import { pool } from '../config/db.js';

function toAlbum(row) {
    return {
        id: row.id,
        title: row.title,
        artist: row.artist,
        releaseYear: row.release_year,
        price: Number(row.price),
        stock: row.stock,
        genreId: row.genre_id,
        genreName: row.genre_name,
    };
}

export async function findAll(filters) {
    let sql = `
    SELECT
      a.id, a.title, a.artist, a.release_year, a.price, a.stock,
      g.id AS genre_id, g.name AS genre_name
    FROM albums a
    INNER JOIN genres g ON g.id = a.genre_id
    WHERE 1=1
  `;
    const params = [];

    if (filters.genreId) {
        sql += ' AND a.genre_id = ?';
        params.push(filters.genreId);
    }

    sql += ' ORDER BY a.title';

    const [rows] = await pool.query(sql, params);
    return rows.map(toAlbum);
}

export async function findById(id) {
    const [rows] = await pool.query(
        `SELECT
            a.id, a.title, a.artist, a.release_year, a.price, a.stock,
            g.id AS genre_id, g.name AS genre_name
        FROM albums a
        INNER JOIN genres g ON g.id = a.genre_id
        WHERE a.id = ?`,
        [id]
    );

    return rows[0] ? toAlbum(rows[0]) : undefined;
}

export async function create({ title, artist, releaseYear, price, stock, genreId }) {
    const [result] = await pool.query(
        'INSERT INTO albums (title, artist, release_year, price, stock, genre_id) VALUES (?, ?, ?, ?, ?, ?)',
        [title, artist, releaseYear, price, stock, genreId]
    );

    return findById(result.insertId);
}

export async function update(id, { title, artist, releaseYear, price, stock, genreId }) {
    const [result] = await pool.query(
        `UPDATE albums
         SET title = ?, artist = ?, release_year = ?, price = ?, stock = ?, genre_id = ?
         WHERE id = ?`,
        [title, artist, releaseYear, price, stock, genreId, id]
    );

    return result.affectedRows > 0;
}

export async function remove(id) {
    const [result] = await pool.query('DELETE FROM albums WHERE id = ?', [id]);
    return result.affectedRows > 0;
}