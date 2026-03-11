const express = require('express');
const cors = require('cors');
const aiRoutes = require('./routes/aiRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'Journey Tracker Backend' });
});

// AI routes
app.use('/api/ai', aiRoutes);

// Global error handler (fallback if you add middleware/errorHandler.js later)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // You can customize this to log errors etc.
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || 'Internal Server Error',
  });
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend listening on http://localhost:${PORT}`);
});
