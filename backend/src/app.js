const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const errorHandler = require('./middleware/error');

const app = express();

// Use security headers
app.use(helmet());

// Enable CORS
app.use(cors({
  origin: 'http://localhost:8080',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.options('*', cors());

// Dev logging middleware
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Body parser
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Health check endpoint (critical for Docker/Kubernetes probes)
app.get('/health', (req, res) => {
  const dbState = mongoose.connection.readyState;
  let status = 'UP';
  let statusCode = 200;

  // Mongoose connection state: 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  if (dbState !== 1) {
    status = 'DOWN';
    statusCode = 503;
  }

  res.status(statusCode).json({
    status,
    timestamp: new Date(),
    services: {
      database: dbState === 1 ? 'UP' : 'DOWN',
    },
  });
});

// Route not found (404) handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: 'API Endpoint not found',
  });
});

// Centralized error handler
app.use(errorHandler);

module.exports = app;
