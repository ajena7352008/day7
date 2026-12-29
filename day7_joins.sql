

SELECT
    users.id,
    users.email,
    users.name,
    notes.id AS note_id,
    notes.title
FROM users
INNER JOIN notes
ON users.id = notes.user_id
ORDER BY users.id;



SELECT
    users.id,
    users.name,
    notes.id AS note_id,
    notes.title
FROM users
LEFT JOIN notes
ON users.id = notes.user_id
ORDER BY users.id;