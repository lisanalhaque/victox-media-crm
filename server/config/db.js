const mongoose = require('mongoose');

/**
 * Connects to MongoDB Atlas. We pass dbName explicitly so the app always
 * uses the "victoxmedia" database, even if the URI forgets the path.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is missing. Add it to server/.env');
  }

  await mongoose.connect(uri, { dbName: 'victoxmedia' });
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}

module.exports = connectDB;
