import mongoose from 'mongoose';

/**
 * Connects to MongoDB database using Mongoose
 * Uses environment variable MONGODB_URI or defaults to local MongoDB
 */
export const connectDatabase = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/calendar-app';
    
    if (!mongoUri) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }

    // Recommended Mongoose connection options
    const options = {
      maxPoolSize: 10, // Maintain up to 10 connections in the pool
      serverSelectionTimeoutMS: 5000, // 5 second timeout for server selection
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
    };

    await mongoose.connect(mongoUri, options);
    
    console.log('MongoDB connected successfully');
    console.log(`Database: ${mongoose.connection.name}`);
    console.log(`Host: ${mongoose.connection.host}:${mongoose.connection.port}`);
    
    // Event listeners to monitor connection status
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log(' MongoDB reconnected');
    });

  } catch (error) {
    console.error('MongoDB connection error:', error);
    console.error('Please check:');
    console.error('   1. MongoDB is running');
    console.error('   2. Connection URI is correct in .env file');
    console.error('   3. Credentials are correct (if using MongoDB Atlas)');
    process.exit(1);
  }
};

