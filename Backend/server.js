// ============================================================================
// server.js
// Entry point for the SachYani Badminton Academy backend API.
// Sets up Express, middleware, database connection, and routes.
// ============================================================================

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

const connectDB = require('./config/db');
const inquiryRoutes = require('./routes/inquiryRoutes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

// Load environment variables from .env
dotenv.config();

// Connect to MongoDB Atlas
connectDB();

const app = express();

// ----------------------------------------------------------------------------
// Core middleware
// ----------------------------------------------------------------------------

// Parse incoming JSON request bodies
app.use(express.json());

// Configure CORS to only allow requests from the frontend origins listed
// in CLIENT_ORIGIN (comma-separated). Falls back to allowing all origins
// if CLIENT_ORIGIN is not set, which is convenient for local development.
const allowedOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser tools (like Postman/curl) with no origin header
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
  })
);

// ----------------------------------------------------------------------------
// Routes
// ----------------------------------------------------------------------------

// Simple health check / root route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SachYani Badminton Academy API is running',
  });
});

// Inquiry API
app.use('/api/inquiry', inquiryRoutes);

// ----------------------------------------------------------------------------
// Error handling (must be registered after all routes)
// ----------------------------------------------------------------------------
app.use(notFound);
app.use(errorHandler);

// ----------------------------------------------------------------------------
// Start server
// ----------------------------------------------------------------------------
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
