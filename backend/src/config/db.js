const mongoose = require('mongoose');

/**
 * Establishes a connection to MongoDB with connection event handling and retry logic.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/devopsx';
  const options = {
    autoIndex: true, // Build indexes in dev/production
  };

  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoUri, options);
    console.log('MongoDB Connected Successfully.');
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    // Exit process with failure code in production, retry in development
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    } else {
      console.log('Retrying MongoDB connection in 5 seconds...');
      setTimeout(connectDB, 5000);
    }
  }
};

// Monitor connection events
mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected! Attempting to reconnect...');
});

mongoose.connection.on('error', (err) => {
  console.error(`MongoDB event error: ${err.message}`);
});

module.exports = connectDB;
