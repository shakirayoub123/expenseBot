const Transaction = require('../models/Transaction');

const addTransaction = async (data) => {
  const transaction = new Transaction(data);
  return await transaction.save();
};

const getTodaySummary = async (discordUserId) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  return await getSummaryByDateRange(discordUserId, startOfDay, endOfDay);
};

const getMonthSummary = async (discordUserId) => {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const endOfMonth = new Date(startOfMonth.getFullYear(), startOfMonth.getMonth() + 1, 0);
  endOfMonth.setHours(23, 59, 59, 999);

  return await getSummaryByDateRange(discordUserId, startOfMonth, endOfMonth);
};

const getBalance = async (discordUserId) => {
  const result = await Transaction.aggregate([
    { $match: { discordUserId: discordUserId.toString() } },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' }
      }
    }
  ]);

  let income = 0;
  let expense = 0;

  result.forEach(item => {
    if (item._id === 'income') income = item.total / 100;
    if (item._id === 'expense') expense = item.total / 100;
  });

  return {
    income,
    expense,
    balance: income - expense
  };
};

const getSummaryByDateRange = async (discordUserId, startDate, endDate) => {
  const transactions = await Transaction.find({
    discordUserId: discordUserId.toString(),
    date: { $gte: startDate, $lte: endDate }
  });

  let income = 0;
  let expense = 0;
  
  transactions.forEach(t => {
    if (t.type === 'income') income += t.amount;
    if (t.type === 'expense') expense += t.amount;
  });

  return {
    income,
    expense,
    balance: income - expense,
    transactions
  };
};

const getHistory = async (discordUserId, limit = 10) => {
  return await Transaction.find({ discordUserId: discordUserId.toString() })
    .sort({ date: -1 })
    .limit(limit);
};

const deleteTransaction = async (discordUserId, transactionId) => {
  return await Transaction.findOneAndDelete({
    _id: transactionId,
    discordUserId: discordUserId.toString()
  });
};

const undoLastTransaction = async (discordUserId) => {
  const lastTransaction = await Transaction.findOne({ discordUserId: discordUserId.toString() })
    .sort({ date: -1 });
    
  if (lastTransaction) {
    await Transaction.findByIdAndDelete(lastTransaction._id);
    return lastTransaction;
  }
  
  return null;
};

// Also calculate top expenses for the month
const getTopExpenses = async (discordUserId, startDate, endDate, limit = 5) => {
  const result = await Transaction.aggregate([
    { 
      $match: { 
        discordUserId: discordUserId.toString(),
        type: 'expense',
        date: { $gte: startDate, $lte: endDate }
      } 
    },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' }
      }
    },
    { $sort: { total: -1 } },
    { $limit: limit }
  ]);
  
  return result.map(item => ({ ...item, total: item.total / 100 }));
};

const deleteAllTransactions = async (discordUserId) => {
  const result = await Transaction.deleteMany({ discordUserId: discordUserId.toString() });
  return result.deletedCount;
};

const updateTransaction = async (discordUserId, transactionId, updateData) => {
  return await Transaction.findOneAndUpdate(
    { _id: transactionId, discordUserId: discordUserId.toString() },
    updateData,
    { new: true } // Returns the updated document
  );
};

const getAllTransactions = async (discordUserId) => {
  return await Transaction.find({ discordUserId: discordUserId.toString() })
    .sort({ date: -1 });
};

module.exports = {
  addTransaction,
  getTodaySummary,
  getMonthSummary,
  getBalance,
  getHistory,
  deleteTransaction,
  undoLastTransaction,
  getTopExpenses,
  deleteAllTransactions,
  updateTransaction,
  getAllTransactions
};
