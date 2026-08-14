const { formatCurrency, formatTransactionMessage } = require('../utils/formatter');
const transactionService = require('../services/transactionService');
const { parseMessage } = require('../services/parserService');
const { AttachmentBuilder } = require('discord.js');

const handleStart = async (message) => {
  const replyMessage = `
Welcome to the Personal Expense Tracker! 📈📉

I can help you track your expenses and income easily. Just send me a message in natural language!

**Examples:**
- \`2000 rent\`
- \`500 for food\`
- \`+50000 salary\`
- \`₹150.50 coffee\`

I will automatically extract the amount, description, and categorize it for you. 
If there's no '+' sign, I treat it as an expense by default.

Use \`/help\` to see all available commands.
`;
  await message.reply(replyMessage);
};

const handleHelp = async (message) => {
  const replyMessage = `
**Available Commands:**
\`/start\` - Welcome message and how to use
\`/help\` - Show this message
\`/today\` - Today's income, expenses, and balance
\`/month\` - Current month's summary and top expenses
\`/balance\` - Total income, expenses, and balance
\`/history\` - Show recent transactions
\`/undo\` - Remove the most recently added transaction
\`/delete <id>\` - Delete a specific transaction by ID

**How to add transactions:**
Just type naturally!
- \`1200 electricity bill\` (Expense)
- \`+5000 freelance\` (Income)
`;
  await message.reply(replyMessage);
};

const handleToday = async (message) => {
  const userId = message.author.id;

  try {
    const summary = await transactionService.getTodaySummary(userId);
    
    const replyMessage = `
📊 **Today's Summary**

💰 Income: ${formatCurrency(summary.income)}
💸 Expenses: ${formatCurrency(summary.expense)}
━━━━━━━━━━━━
💵 Balance: ${formatCurrency(summary.balance)}
`;
    await message.reply(replyMessage);
  } catch (error) {
    await message.reply("❌ Failed to get today's summary. Please try again later.");
  }
};

const handleMonth = async (message) => {
  const userId = message.author.id;

  try {
    const summary = await transactionService.getMonthSummary(userId);
    
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const endOfMonth = new Date(startOfMonth.getFullYear(), startOfMonth.getMonth() + 1, 0);
    endOfMonth.setHours(23, 59, 59, 999);
    
    const topExpenses = await transactionService.getTopExpenses(userId, startOfMonth, endOfMonth);
    
    const monthName = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });

    let replyMessage = `
📊 **${monthName}**

💰 Income: ${formatCurrency(summary.income)}
💸 Expenses: ${formatCurrency(summary.expense)}
━━━━━━━━━━━━
💵 Balance: ${formatCurrency(summary.balance)}
`;

    if (topExpenses.length > 0) {
      replyMessage += `\n**Top Expenses:**\n`;
      topExpenses.forEach(exp => {
        replyMessage += `📁 ${exp._id} — ${formatCurrency(exp.total)}\n`;
      });
    }

    await message.reply(replyMessage);
  } catch (error) {
    await message.reply("❌ Failed to get month's summary. Please try again later.");
  }
};

const handleBalance = async (message) => {
  const userId = message.author.id;

  try {
    const balance = await transactionService.getBalance(userId);
    
    const replyMessage = `
⚖️ **Total Balance**

💰 Total Income: ${formatCurrency(balance.income)}
💸 Total Expenses: ${formatCurrency(balance.expense)}
━━━━━━━━━━━━
💵 Net Balance: ${formatCurrency(balance.balance)}
`;
    await message.reply(replyMessage);
  } catch (error) {
    await message.reply("❌ Failed to get balance. Please try again later.");
  }
};

const handleHistory = async (message) => {
  const userId = message.author.id;

  try {
    const history = await transactionService.getHistory(userId, 10); // Show last 10
    
    if (history.length === 0) {
      return await message.reply("No recent transactions found.");
    }

    let replyMessage = `📜 **Recent Transactions**\n\n`;
    
    history.forEach(t => {
      const isIncome = t.type === 'income';
      const emoji = isIncome ? '🟩' : '🟥';
      const sign = isIncome ? '+' : '-';
      const dateStr = t.date.toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric'
      });
      
      replyMessage += `📅 **${dateStr}** | ${emoji} ${isIncome ? 'Income' : 'Expense'}\n`;
      replyMessage += `💰 **Amount:** ${sign}${formatCurrency(t.amount)}\n`;
      replyMessage += `📝 **Reason:** ${t.description} (${t.category})\n`;
      replyMessage += `🆔 \`/delete ${t._id}\`\n\n`;
    });

    await message.reply(replyMessage);
  } catch (error) {
    await message.reply("❌ Failed to get history. Please try again later.");
  }
};

const handleDelete = async (message, args) => {
  const userId = message.author.id;
  const transactionId = args[0];

  if (!transactionId) {
    return await message.reply("Please provide an ID. Example: `/delete 64a1b2c3d4e5f60001234567`");
  }

  try {
    const deleted = await transactionService.deleteTransaction(userId, transactionId);
    
    if (deleted) {
      await message.reply(`✅ Transaction deleted successfully.\n\n💸 ${formatCurrency(deleted.amount)}\n📝 ${deleted.description}`);
    } else {
      await message.reply("❌ Transaction not found or you don't have permission to delete it.");
    }
  } catch (error) {
    await message.reply("❌ Failed to delete transaction. Make sure the ID is correct.");
  }
};

const handleUndo = async (message) => {
  const userId = message.author.id;

  try {
    const undone = await transactionService.undoLastTransaction(userId);
    
    if (undone) {
      await message.reply(`⏪ Undid last transaction:\n\n💸 ${formatCurrency(undone.amount)}\n📝 ${undone.description}`);
    } else {
      await message.reply("❌ No transactions found to undo.");
    }
  } catch (error) {
    await message.reply("❌ Failed to undo transaction.");
  }
};

const handleClear = async (message) => {
  const userId = message.author.id;

  try {
    const deletedCount = await transactionService.deleteAllTransactions(userId);
    if (deletedCount > 0) {
      await message.reply(`✅ Successfully deleted all **${deletedCount}** transactions. Your history is now completely clear.`);
    } else {
      await message.reply("⚠️ You have no transactions to delete.");
    }
  } catch (error) {
    await message.reply("❌ Failed to clear transactions.");
  }
};

const handleEdit = async (message, args) => {
  const userId = message.author.id;
  const transactionId = args[0];

  if (!transactionId) {
    return await message.reply("❌ Please provide the transaction ID to edit. Example: `/edit 64a1b2c3d4e5f6 2500 new description`");
  }

  const updateText = args.slice(1).join(' ');
  if (!updateText) {
    return await message.reply("❌ Please provide the new amount and description. Example: `/edit 64a1b2c3d4e5f6 2500 new description`");
  }

  const parsedData = parseMessage(updateText);
  if (!parsedData) {
    return await message.reply("❌ I couldn't understand the new format. Please use a format like `2000 rent`.");
  }

  try {
    const updatedTransaction = await transactionService.updateTransaction(userId, transactionId, parsedData);
    
    if (updatedTransaction) {
      const todaySummary = await transactionService.getTodaySummary(userId);
      const balance = await transactionService.getBalance(userId);

      let response = `✅ **Transaction Updated**\n\n`;
      response += formatTransactionMessage(updatedTransaction);
      response += `\n\n📊 **Today's ${updatedTransaction.type === 'expense' ? 'expenses' : 'income'}**: ${formatCurrency(updatedTransaction.type === 'expense' ? todaySummary.expense : todaySummary.income)}`;
      response += `\n💰 **Balance**: ${formatCurrency(balance.balance)}`;
      
      await message.reply(response);
    } else {
      await message.reply("❌ Transaction not found or you don't have permission to edit it.");
    }
  } catch (error) {
    await message.reply("❌ Failed to edit transaction. Make sure the ID is correct.");
  }
};

const handleExport = async (message) => {
  const userId = message.author.id;
  try {
    const transactions = await transactionService.getAllTransactions(userId);
    if (!transactions || transactions.length === 0) {
      return await message.reply("⚠️ You have no transactions to export.");
    }

    const escapeCSV = (str) => `"${String(str).replace(/"/g, '""')}"`;
    
    let csvString = 'ID,Date,Type,Amount,Category,Description\n';
    
    transactions.forEach(t => {
      const dateStr = t.date.toISOString().split('T')[0];
      const typeStr = t.type;
      const amountStr = String(t.amount);
      const catStr = escapeCSV(t.category);
      const descStr = escapeCSV(t.description);
      const idStr = t._id.toString();
      
      csvString += `${idStr},${dateStr},${typeStr},${amountStr},${catStr},${descStr}\n`;
    });

    const attachment = new AttachmentBuilder(Buffer.from(csvString, 'utf-8'), { name: 'transactions.csv' });
    
    await message.reply({ 
      content: '✅ **Export Successful!** Here is the table of all your data:', 
      files: [attachment] 
    });
  } catch (error) {
    await message.reply("❌ Failed to export data. Please try again.");
  }
};

module.exports = {
  handleStart,
  handleHelp,
  handleToday,
  handleMonth,
  handleBalance,
  handleHistory,
  handleDelete,
  handleUndo,
  handleClear,
  handleEdit,
  handleExport
};
