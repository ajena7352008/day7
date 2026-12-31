
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { db } from './prisma/db.js';

const app = express();
const PORT = 3001;

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is missing from environment variables');
}

// Middleware
app.use(express.json());
app.use(cors());

// Request logger
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// JWT Authentication Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      message: 'Access token required',
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    if (typeof decoded !== 'object' || !decoded.id) {
      return res.status(403).json({
        message: 'Invalid token',
      });
    }

    req.user = {
      id: decoded.id,
      email: decoded.email,
    };

    next();
  } catch (error) {
    return res.status(403).json({
      message: 'Invalid or expired token',
    });
  }
}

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

// POST: User Signup
app.post('/auth/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Name, email, and password are required',
      });
    }

    const existingUsers = await db.orm.public.User
      .where({ email })
      .all();

    if (existingUsers.length > 0) {
      return res.status(409).json({
        message: 'Email already registered',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await db.orm.public.User.create({
      name,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      message: 'Signup failed',
    });
  }
});

// POST: User Login
app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required',
      });
    }

    const users = await db.orm.public.User
      .where({ email })
      .all();

    if (users.length === 0) {
      return res.status(401).json({
        message: 'Invalid email or password',
      });
    }

    const user = users[0];

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: 'Invalid email or password',
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
      },
      JWT_SECRET,
      {
        expiresIn: '1h',
      }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      message: 'Login failed',
    });
  }
});

// Protect all Notes API routes
app.use('/api/notes', authenticateToken);

// GET: Fetch only logged-in user's notes
app.get('/api/notes', async (req, res) => {
  try {
    const notes = await db.orm.public.Note
      .where({ userId: req.user.id })
      .all();

    res.json(notes);
  } catch (error) {
    console.error('Error fetching notes:', error);
    res.status(500).json({
      message: 'Failed to fetch notes',
    });
  }
});

// POST: Create a note for logged-in user
app.post('/api/notes', async (req, res) => {
  try {
    if (!req.body?.title) {
      return res.status(400).json({
        message: 'Title is required',
      });
    }

    const newNote = await db.orm.public.Note.create({
      title: req.body.title,
      content: req.body.content,
      userId: req.user.id,
    });

    res.status(201).json(newNote);
  } catch (error) {
    console.error('Error creating note:', error);
    res.status(500).json({
      message: 'Failed to create note',
    });
  }
});

// PUT: Update only logged-in user's note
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
        userId: req.user.id,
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

// DELETE: Delete only logged-in user's note
app.delete('/api/notes/:id', async (req, res) => {
  try {
    const noteId = Number(req.params.id);

    const deletedNote = await db.orm.public.Note
      .where({
        id: noteId,
        userId: req.user.id,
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
