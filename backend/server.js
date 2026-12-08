require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');

// Loading the listener registers it once at server startup.
require('./listeners/reminderListener');
const routes = require('./routes/apiRoutes');

const app = express();
app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.get('/api/v1/health', (req, res) => {
  res.json({ success: true, message: 'MediSlot API is running' });
});

app.use('/api/v1', routes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error(`[ERROR] ${err.message}`);
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: Object.values(err.errors).map(item => item.message)
    });
  }
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: 'Duplicate value already exists' });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid identifier' });
  }
  res.status(500).json({ success: false, message: 'Internal server error' });
});

const PORT = process.env.PORT || 5001;

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Copy backend/.env.example to backend/.env.');
  process.exit(1);
}

connectDB()
  .then(() => app.listen(PORT, () => console.log(`MediSlot API running on http://localhost:${PORT}`)))
  .catch(error => {
    console.error('Unable to connect to MongoDB:', error.message);
    process.exit(1);
  });
