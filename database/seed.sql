USE record_store;

INSERT INTO genres (id, name) VALUES
    (1, 'Rock'),
    (2, 'Pop'),
    (3, 'Hip Hop'),
    (4, 'MPB');

INSERT INTO albums (id, title, artist, release_year, price, stock, genre_id) VALUES
    (1, 'Abbey Road', 'The Beatles', 1969, 120.00, 5, 1),
    (2, 'Nevermind', 'Nirvana', 1991, 110.00, 8, 1),
    (3, 'The Dark Side of the Moon', 'Pink Floyd', 1973, 150.00, 3, 1),
    (4, 'Iowa', 'Slipknot', 2001, 140.00, 4, 1),
    (5, 'A Night at the Opera', 'Queen', 1975, 135.00, 6, 1),
    (6, 'Thriller', 'Michael Jackson', 1982, 130.00, 6, 2),
    (7, 'Equilibrivm', 'Anitta', 2026, 100.00, 9, 2),
    (8, 'Heaven Knows', 'PinkPantheress', 2023, 90.00, 7, 2),
    (9, 'Poster Girl', 'Zara Larsson', 2021, 95.00, 8, 2),
    (10, 'IGOR', 'Tyler, the Creator', 2019, 115.00, 5, 3),
    (11, 'The Marshall Mathers LP', 'Eminem', 2000, 125.00, 4, 3),
    (12, 'Coisas Naturais', 'Marina Sena', 2023, 105.00, 10, 4);
  
  SELECT * FROM albums;

  INSERT INTO users (name, email, password_hash, role) VALUES
    ('Admin', 'admin@recordstore.com', '$2b$10$7/XpjDxdf/rIJV9Olola3eamCBTFPgApxssBR2EcUe22Xu5SGxCei', 'admin');