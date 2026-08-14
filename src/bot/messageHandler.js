const { parseMessage } = require('../services/parserService');
const transactionService = require('../services/transactionService');
const { formatTransactionMessage, formatCurrency } = require('../utils/formatter');
const commands = require('./commands');
const logger = require('../utils/logger');

const handleTextMessage = async (message) => {
  const text = message.content;
  const userId = message.author.id;

  // Ignore traditional commands
  if (text.startsWith('/')) {
    return;
  }

  // Handle natural language commands
  const lowerText = text.toLowerCase();
  if (lowerText === 'total balance' || lowerText === 'balance') {
    return await commands.handleBalance(message);
  }
  if (lowerText === 'today') {
    return await commands.handleToday(message);
  }
  if (lowerText === 'history' || lowerText === 'logs' || lowerText === 'recent') {
    return await commands.handleHistory(message);
  }
  if (lowerText === 'delete all logs' || lowerText === 'clear history' || lowerText === 'clear logs' || lowerText === 'reset' || lowerText === 'delete all') {
    return await commands.handleClear(message);
  }
  if (lowerText === 'month' || lowerText === 'this month') {
    return await commands.handleMonth(message);
  }
  if (lowerText === 'export data' || lowerText === 'download table' || lowerText === 'all data') {
    return await commands.handleExport(message);
  }

  const parsedData = parseMessage(text);

  if (!parsedData) {
    return await message.reply("❌ I couldn't understand that format.\n\nPlease use a format like:\n`2000 rent`\n`+50000 salary`");
  }

  try {
    const transactionData = {
      discordUserId: userId,
      ...parsedData
    };

    const savedTransaction = await transactionService.addTransaction(transactionData);
    
    const todaySummary = await transactionService.getTodaySummary(userId);
    const balance = await transactionService.getBalance(userId);

    let response = formatTransactionMessage(savedTransaction);
    
    // Add summaries at the bottom
    response += `\n\n📊 **Today's ${savedTransaction.type === 'expense' ? 'expenses' : 'income'}**: ${formatCurrency(savedTransaction.type === 'expense' ? todaySummary.expense : todaySummary.income)}`;
    response += `\n💰 **Balance**: ${formatCurrency(balance.balance)}`;

    await message.reply(response);

  } catch (error) {
    logger.error(`Error saving transaction: ${error.message}`);
    await message.reply("❌ An error occurred while saving your transaction. Please try again.");
  }
};

module.exports = {
  handleTextMessage,
};
