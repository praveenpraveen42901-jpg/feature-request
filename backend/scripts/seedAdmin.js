require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

async function seedAdmin() {
  const name = process.env.ADMIN_NAME || 'Administrator';
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';

  if (!email || !password) {
    console.error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in environment variables.');
    process.exit(1);
  }

  try {
    await connectDB();

    const existing = await User.findOne({ email }).select('+password');
    if (existing) {
      const passwordMatches = await existing.comparePassword(password);
      if (existing.role !== 'ADMIN' || !passwordMatches) {
        existing.role = 'ADMIN';
        if (!passwordMatches) {
          existing.password = password;
        }
        await existing.save();
        console.log('Synchronized existing account with configured ADMIN settings.');
      } else {
        console.log('Admin account already exists.');
      }
      return;
    }

    await User.create({
      name,
      email,
      password,
      role: 'ADMIN',
    });

    console.log('Admin account seeded successfully.');
  } catch (err) {
    console.error('Failed to seed admin:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedAdmin();
