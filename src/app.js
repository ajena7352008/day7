import express from 'express';
import cors from 'cors';
import { db } from './prisma/db.js';

const app = express();
const PORT = 3001;

// Middleware
app.use(express.json());
app.use(cors());

// Request logger
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Home route
app.get('/', (req, res) => {
  res.send('Welcome to PostgreSQL Notes API!');
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Server is running successfully',
  });
});

// GET: Fetch all notes from PostgreSQL
app.get('/api/notes', async (req, res) => {
  try {
    const notes = await db.orm.public.Note.all();

    res.json(notes);
  } catch (error) {
    console.error('Error fetching notes:', error);

    res.status(500).json({
      message: 'Failed to fetch notes',
    });
  }
});
// POST: Create a new note
app.post('/api/notes', async (req, res) => {
  try {
    const userId = Number(req.body?.userId);

    // Validate required fields
    if (!req.body?.title || !Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        message: 'A valid title and userId are required',
      });
    }
// Check whether the user exists
const users = await db.orm.public.User.all();

const userExists = users.some(user => user.id === userId);

if (!userExists) {
  return res.status(404).json({
    message: 'User not found',
  });
}
    // Create note in PostgreSQL
    const newNote = await db.orm.public.Note.create({
      title: req.body.title,
      content: req.body.content,
      userId: userId,
    });

    res.status(201).json(newNote);
  } catch (error) {
    console.error('Error creating note:', error);

    res.status(500).json({
      message: 'Failed to create note',
    });
  }
});

// PUT: Update an existing note
app.put('/api/notes/:id', async (req, res) => {
  try {
   if (!req.body.title) {
  return res.status(400).json({
    message: 'Title is required',
  });
}
  
    const noteId = Number(req.params.id);

    const updatedNote = await db.orm.public.Note
      .where({
        id: noteId,
      })
      .updateFirst({
        title: req.body.title,
        content: req.body.content,
      });

if (!updatedNote) {
  return res.status(404).json({
    message: 'Note not found',
  });
}

res.json(updatedNote);
  } catch (error) {
    console.error('Error updating note:', error);

    res.status(500).json({
      message: 'Failed to update note',
    });
  }
});

// DELETE: Delete an existing note
app.delete('/api/notes/:id', async (req, res) => {
  try {
    const noteId = Number(req.params.id);

    const deletedNote = await db.orm.public.Note
      .where({
        id: noteId,
      })
      .deleteFirst();

    if (!deletedNote) {
      return res.status(404).json({
        message: 'Note not found',
      });
    }

    res.json({
      message: 'Note deleted successfully',
      deletedNote,
    });
  } catch (error) {
    console.error('Error deleting note:', error);

    res.status(500).json({
      message: 'Failed to delete note',
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});