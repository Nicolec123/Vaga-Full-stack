import mongoose from 'mongoose';

/**
 * Connects to MongoDB database using Mongoose
 * Uses environment variable MONGODB_URI or defaults to local MongoDB
 */
export const connectDatabase = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/calendar-app';
    
    if (!mongoUri) {
      throw new Error('MONGODB_URI não está definida nas variáveis de ambiente');
    }

    // Recommended Mongoose connection options
    const options = {
      maxPoolSize: 10, // Maintain up to 10 connections in the pool
      serverSelectionTimeoutMS: 5000, // 5 second timeout for server selection
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
    };

    await mongoose.connect(mongoUri, options);
    
    console.log('MongoDB conectado com sucesso');
    console.log(`Banco de dados: ${mongoose.connection.name}`);
    console.log(`Host: ${mongoose.connection.host}:${mongoose.connection.port}`);
    
    // Event listeners to monitor connection status
    mongoose.connection.on('error', (err) => {
      console.error('Erro de conexão com MongoDB:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB desconectado');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('MongoDB reconectado');
    });

  } catch (error) {
    console.error('Erro de conexão com MongoDB:', error);
    console.error('Por favor, verifique:');
    console.error('   1. O MongoDB está rodando');
    console.error('   2. A URI de conexão está correta no arquivo .env');
    console.error('   3. As credenciais estão corretas (se estiver usando MongoDB Atlas)');
    process.exit(1);
  }
};

