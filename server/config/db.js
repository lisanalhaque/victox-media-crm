const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is missing. Add it to server/.env');
  }

  // Pass dbName explicitly so "victoxmedia" is used even if the URI omits it.
  await mongoose.connect(uri, { dbName: 'victoxmedia' });
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}

module.exports = connectDB;
