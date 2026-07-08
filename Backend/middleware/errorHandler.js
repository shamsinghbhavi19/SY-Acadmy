// ============================================================================
// middleware/errorHandler.js
// Centralized error handling middleware. Catches errors thrown/passed via
// next(error) anywhere in the app (routes, controllers, other middleware)
// and returns a consistent JSON error response.
// ============================================================================

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || res.statusCode;
  if (!statusCode || statusCode < 400) statusCode = 500;

  let message = err.message || 'Internal Server Error';

  // Handle Mongoose validation errors (e.g. from schema-level rules)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const errors = {};
    Object.values(err.errors).forEach((fieldError) => {
      errors[fieldError.path] = fieldError.message;
    });
    return res.status(statusCode).json({
      success: false,
      message: 'Validation failed. Please check the fields below.',
      errors,
    });
  }

  // Handle malformed MongoDB ObjectIds
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for field: ${err.path}`;
  }

  // Handle duplicate key errors from MongoDB
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {}).join(', ');
    message = `Duplicate value provided for field: ${field}`;
  }

  res.status(statusCode).json({
    success: false,
    message,
    // Only expose the stack trace in development for easier debugging
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};

module.exports = errorHandler;
