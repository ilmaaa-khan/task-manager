require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');

const app = express();

// ---- Middleware ----
app.use(cors());
app.use(express.json());

// ---- Serve the frontend (plain HTML/CSS/JS) ----
app.use(express.static(path.join(__dirname, '../frontend')));

// ---- API Routes ----
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Simple health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Task Manager API is running.' });
});

// ---- Check required environment variables ----
if (!process.env.MONGO_URI || process.env.MONGO_URI.includes('PASTE_YOUR')) {
  console.error('\n❌ MONGO_URI is missing! Open backend/.env and paste your MongoDB connection string.\n');
  process.exit(1);
}
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.includes('PASTE_ANY')) {
  console.error('\n❌ JWT_SECRET is missing! Open backend/.env and set any random secret string.\n');
  process.exit(1);
}

// ---- Connect to MongoDB, then start the server ----
const PORT = process.env.PORT || 5001;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`✅ Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });
