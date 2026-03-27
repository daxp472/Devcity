const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/mongoose');
const authRoutes = require('./routes/authRoutes');
const developerRoutes = require('./routes/developerRoutes');
const leaderboardRoutes = require('./routes/leaderboardRoutes');
const cityRoutes = require('./routes/cityRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

console.log('🚀 Starting DevCity Backend...');

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/developers', developerRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/city', cityRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'DevCity - Developer Activity Analyzer ',
    version: '3.0.0 - Production Ready',
    status: 'Running',
    timestamp: new Date(),
    features: {
      'Core': 'GitHub & LeetCode auto-tracking',
      'Buildings': '14 interactive buildings with progression',
      'Analytics': 'Real-time devScore calculation',
      'Updates': 'Automatic data refresh & history'
    },
    endpoints: {
      'Health': 'GET /health',
      'Auth': {
        'Register': 'POST /api/auth/register',
        'Login': 'POST /api/auth/login',
        'Me': 'GET /api/auth/me'
      },
      'Developers': {
        'Register': 'POST /api/developers/register - (github_username, leetcode_username, userId)',
        'Fetch Data': 'POST /api/developers/:developerId/fetch-data - Auto-fetch from platforms',
        'Get Profile': 'GET /api/developers/:developerId - Complete profile with all stats',
        'Get Stats': 'GET /api/developers/:developerId/stats - Score & metrics',
        'Get Buildings': 'GET /api/developers/:developerId/buildings - City & buildings',
        'History': 'GET /api/developers/:developerId/history - Update history',
        'Data Status': 'GET /api/developers/:developerId/data-status - Check if data is fresh',
        'Update Profile': 'PUT /api/developers/:developerId/profile - Edit profile info',
        'Upgrade Building': 'POST /api/developers/:developerId/buildings/:buildingKey/upgrade - Update building level'
      }
    },
    docs: 'See /docs folder for complete API documentation'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('❌ Server error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'production' ? 'An error occurred' : err.message
  });
});

const server = app.listen(PORT, () => {
  console.log(`\n✅ Server is running on port ${PORT}`);
  console.log(`📍 API available at http://localhost:${PORT}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/health\n`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

module.exports = app;
