import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import dns from 'node:dns';
import app from './src/app.js';

dns.setServers(['8.8.8.8', '8.8.4.4']);

const PORT = process.env.PORT || 5001;

async function start() {
  if (!process.env.RAG_MONGODB_URI) {
    throw new Error('RAG_MONGODB_URI is missing in ragbackend/.env');
  }

  await mongoose.connect(process.env.RAG_MONGODB_URI, {
    dbName: process.env.RAG_DB_NAME || undefined,
    serverSelectionTimeoutMS: 10000
  });

  console.log('RAG database connected');

  app.listen(PORT, () => {
    console.log(`SportSync RAG API running on port ${PORT}`);
  });
}

start().catch(error => {
  console.error('RAG service startup failed:', error.message);
  process.exit(1);
});