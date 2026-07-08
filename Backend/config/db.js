// ============================================================================
// config/db.js
// Handles the MongoDB Atlas connection using Mongoose.
// ============================================================================

const mongoose = require('mongoose');

/**
 * Connects to MongoDB Atlas using the connection string defined in .env
 * (MONGO_URI). Exits the process if the connection fails, since the API
 * cannot function without a database.
 */
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
      throw new Error('MONGO_URI is not defined in the environment variables');
    }

    const conn = await mongoose.connect(mongoUri);

    console.log(`MongoDB Atlas connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    // Stop the server from running without a working database connection.
    process.exit(1);
  }
};

module.exports = connectDB;
