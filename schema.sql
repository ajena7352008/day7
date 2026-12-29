
-- DAY 7: USERS AND NOTES DATABASE

-- Create Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create Notes Table
CREATE TABLE notes (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT,
    user_id INTEGER NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

-- Create index
CREATE INDEX IF NOT EXISTS notes_user_id_idx_6c952402
ON notes(user_id);
-- Insert Users
INSERT INTO users (name, email, password)
VALUES
('Anshika', 'anshika@gmail.com', 'demo123'),
('Rahul', 'rahul@gmail.com', 'demo456'),
('Priya', 'priya@gmail.com', 'demo789');

-- Insert Notes
INSERT INTO notes (title, content, user_id)
VALUES
('Learn Node.js', 'Understand backend development', 1),
('Learn SQL', 'Practise SQL queries', 1),
('Learn React', 'Understand frontend development', 2);

-- Display Users and Their Notes
SELECT users.name, notes.title
FROM users
INNER JOIN notes
ON users.id = notes.user_id;

-- Display All Users Including Those Without Notes
SELECT users.name, notes.title
FROM users
LEFT JOIN notes
ON users.id = notes.user_id;
