require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoute');
const errorMiddleware = require('./middleware/errorMiddleware');

const app = express();
const port = process.env.PORT || 5000;

app.use(express.json());

app.get('/health', (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  res.status(databaseConnected ? 200 : 503).json({
    message: databaseConnected ? 'User management API is healthy' : 'Database connection is unavailable',
    database: databaseConnected ? 'connected' : 'disconnected'
  });
});

app.use('/api/users', userRoutes);
app.use((req, res) => res.status(404).json({ error: { status: 404, message: 'Route not found' } }));
app.use(errorMiddleware);

const startServer = async () => {
  await connectDB();
  app.listen(port, () => console.log(`Server running on port ${port}`));
};

if (require.main === module) startServer().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

module.exports = app;
