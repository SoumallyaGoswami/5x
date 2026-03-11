const express = require('express');
const cors = require('cors');

// Route imports
const courseRoutes = require('./routes/courseRoutes');
const notesRoutes = require('./routes/notesRoutes');
const plannerRoutes = require('./routes/plannerRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const taskRoutes = require('./routes/taskRoutes');
const aiRoutes = require('./routes/aiRoutes');

// Global error handler middleware
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Core middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Journey Tracker backend is running' });
});

// Mount all feature routes under /api
app.use('/api/courses', courseRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/planner', plannerRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/ai', aiRoutes);

// 404 handler for unmatched routes
app.use((req, res, next) => {
  res.status(404).json({ error: 'Not found' });
});

// Global error handler (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Journey Tracker backend listening on port ${PORT}`);
});

