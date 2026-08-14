require('dotenv').config();

const config = {
  PORT: process.env.PORT || 3000,
  MONGODB_URI: process.env.MONGODB_URI,
  DISCORD_BOT_TOKEN: process.env.DISCORD_BOT_TOKEN,
  NODE_ENV: process.env.NODE_ENV || 'development',
};

// Validate required environment variables
const requiredConfig = ['MONGODB_URI', 'DISCORD_BOT_TOKEN'];

for (const key of requiredConfig) {
  if (!config[key]) {
    console.error(`FATAL ERROR: ${key} is missing in environment variables.`);
    process.exit(1);
  }
}

module.exports = config;
