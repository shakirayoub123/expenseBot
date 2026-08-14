const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);
};

const formatTransactionMessage = (transaction) => {
  const isIncome = transaction.type === 'income';
  const emoji = isIncome ? '🟩' : '🟥';
  const typeText = isIncome ? 'Income' : 'Expense';
  
  const dateStr = transaction.date.toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
  
  return `✅ **Transaction Logged Successfully**\n
${emoji} **Amount:** ${formatCurrency(transaction.amount)}
📅 **Date:** ${dateStr}
📝 **Reason:** ${transaction.description}
📁 **Category:** ${transaction.category}`;
};

module.exports = {
  formatCurrency,
  formatTransactionMessage,
};
