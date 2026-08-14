const { Client, GatewayIntentBits } = require('discord.js');
const config = require('../config/env');
const logger = require('../utils/logger');
const commands = require('./commands');
const { handleTextMessage } = require('./messageHandler');

const initBot = () => {
  if (config.NODE_ENV === 'test') {
    return null;
  }

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.DirectMessages,
    ]
  });

  client.once('ready', () => {
    logger.info(`Discord Bot initialized and logged in as ${client.user.tag}`);
  });

  client.on('messageCreate', async (message) => {
    // Ignore messages from other bots
    if (message.author.bot) return;

    const text = message.content.trim();

    // Command handling
    if (text.startsWith('/')) {
      const args = text.slice(1).trim().split(/ +/);
      const command = args.shift().toLowerCase();

      switch (command) {
        case 'start':
          await commands.handleStart(message);
          break;
        case 'help':
          await commands.handleHelp(message);
          break;
        case 'today':
          await commands.handleToday(message);
          break;
        case 'month':
          await commands.handleMonth(message);
          break;
        case 'balance':
          await commands.handleBalance(message);
          break;
        case 'history':
          await commands.handleHistory(message);
          break;
        case 'undo':
          await commands.handleUndo(message);
          break;
        case 'delete':
          await commands.handleDelete(message, args);
          break;
        case 'clear':
          await commands.handleClear(message);
          break;
        case 'edit':
          await commands.handleEdit(message, args);
          break;
        case 'export':
          await commands.handleExport(message);
          break;
        default:
          // Not a recognized command
          break;
      }
    } else {
      // Natural language text parsing
      await handleTextMessage(message);
    }
  });

  client.on('error', (error) => {
    logger.error(`Discord Client Error: ${error.message}`);
  });

  client.login(config.DISCORD_BOT_TOKEN);

  return client;
};

module.exports = initBot;
