require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../model/userSchema');
const required = ['MONGO_URI', 'ADMIN_NAME', 'ADMIN_EMAIL', 'ADMIN_AGE'];
const removeAdminPassword = () => { const envPath = path.resolve(__dirname, '..', '.env'); if (!fs.existsSync(envPath)) return; const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/).filter((line) => !line.startsWith('ADMIN_PASSWORD=')); fs.writeFileSync(envPath, lines.join('\n')); };
const createAdmin = async () => {
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) throw new Error(`Missing required environment variable(s): ${missing.join(', ')}`);
  await connectDB();
  if (await User.exists({ role: 'ADMIN' })) { console.log('An ADMIN already exists'); return; }
  if (!process.env.ADMIN_PASSWORD) throw new Error('Missing required environment variable(s): ADMIN_PASSWORD');
  await User.create({ name: process.env.ADMIN_NAME, email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD, age: Number(process.env.ADMIN_AGE), role: 'ADMIN' });
  removeAdminPassword();
  console.log('Admin created successfully');
};
createAdmin().catch((error) => { console.error(error.code === 11000 ? 'Email already exists' : error.message); process.exitCode = 1; }).finally(async () => { await mongoose.disconnect(); });
