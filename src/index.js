process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
const express = require('express');
const config = require('./config/env');
const connectDB = require('./config/db');
const logger = require('./utils/logger');
const initBot = require('./bot');

const app = express();

// Middleware
app.use(express.json());

// Basic health check route
app.get('/', (req, res) => {
  res.send('Discord Expense Tracker Bot is running.');
});

// Initialize App
const startServer = async () => {
  try {
    // 1. Connect to Database
    await connectDB();
    
    // 2. Initialize Discord Bot
    initBot();

    // 3. Start Express Server
    app.listen(config.PORT, () => {
      logger.info(`Server running in ${config.NODE_ENV} mode on port ${config.PORT}`);
    });
  } catch (error) {
    logger.error(`Error starting application: ${error.message}`);
    process.exit(1);
  }
};

startServer();
