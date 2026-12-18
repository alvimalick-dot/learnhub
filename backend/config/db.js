const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connect to MongoDB.
 * - MONGO_URI=mongodb://... or mongodb+srv://...  -> connects to that database (local MongoDB / Atlas)
 * - MONGO_URI=memory                               -> starts an in-memory MongoDB (demo / testing, no install needed)
 */
async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri) throw new Error('MONGO_URI is not set. Copy .env.example to .env and fill it in.');

  if (uri === 'memory') {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('learnhub');
    console.log('Using in-memory MongoDB (data resets when the server stops)');
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}

module.exports = { connectDB, disconnectDB };
