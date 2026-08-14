const { determineCategory } = require('./categoryService');

const parseMessage = (text) => {
  if (!text || typeof text !== 'string') {
    return null;
  }

  // Remove commas for easier amount parsing (e.g. 2,000 -> 2000)
  let cleanText = text.replace(/,/g, '');

  // Regex to extract amount (with optional + or - sign, optional currency symbols, and optional 'k' suffix)
  // Matches: +5000, -200, 200.50, ₹1000, Rs 500, Rs. 500, 10k, 1.5k
  const amountRegex = /([+-]?)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*([kK]?)/i;
  
  const amountMatch = cleanText.match(amountRegex);

  if (!amountMatch) {
    return null; // Could not find a valid amount
  }

  const sign = amountMatch[1];
  let amount = parseFloat(amountMatch[2]);
  const isThousand = amountMatch[3].toLowerCase() === 'k';
  
  if (isThousand) {
    amount *= 1000;
  }
  
  if (isNaN(amount) || amount <= 0) {
    return null;
  }

  // Determine type
  // Default is expense unless explicitly marked with '+'
  let type = 'expense';
  if (sign === '+') {
    type = 'income';
  } else if (sign === '-') {
    type = 'expense'; // Explicitly expense
  } else {
    // If no sign is provided, we can look for words like "salary", "received" to guess income, 
    // but the spec says "If there is no + sign, treat the transaction as an expense by default."
    type = 'expense';
  }

  // Extract description: remove the matched amount string from the text
  let rawDescription = cleanText.replace(amountMatch[0], '').trim();

  // Remove common filler words at the beginning
  const fillers = ['tfr', 'for', 'to', 'paid', 'spent on'];
  
  let words = rawDescription.split(/\s+/);
  while (words.length > 0 && fillers.includes(words[0].toLowerCase())) {
    words.shift(); // Remove the filler word
  }
  
  let description = words.join(' ').trim();
  
  // Capitalize first letter
  if (description) {
    description = description.charAt(0).toUpperCase() + description.slice(1);
  } else {
    description = 'No description';
  }

  const category = determineCategory(description);

  return {
    amount,
    type,
    description,
    category
  };
};

module.exports = {
  parseMessage,
};
