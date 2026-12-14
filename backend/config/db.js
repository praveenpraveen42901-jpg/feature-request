const mongoose = require('mongoose');
const User = require('../models/User');
const FeatureRequest = require('../models/FeatureRequest');

async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not defined');
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  // Verify and synchronize critical indexes before serving traffic
  await Promise.all([
    User.syncIndexes(),
    FeatureRequest.syncIndexes(),
  ]);

  return mongoose.connection;
}

module.exports = connectDB;
