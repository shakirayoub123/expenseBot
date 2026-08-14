const categories = {
  Rent: ['rent', 'house', 'apartment', 'flat'],
  Food: ['food', 'lunch', 'dinner', 'breakfast', 'restaurant', 'cafe', 'swiggy', 'zomato'],
  Grocery: ['grocery', 'groceries', 'supermarket', 'mart', 'blinkit', 'zepto', 'instamart'],
  Shopping: ['shopping', 'clothes', 'shoes', 'amazon', 'flipkart', 'myntra'],
  Transport: ['transport', 'uber', 'ola', 'rapido', 'bus', 'train', 'flight', 'metro', 'cab', 'fuel', 'petrol', 'diesel'],
  Bills: ['bill', 'electricity', 'water', 'internet', 'wifi', 'recharge', 'mobile', 'gas'],
  Entertainment: ['movie', 'cinema', 'netflix', 'prime', 'spotify', 'game', 'concert', 'entertainment'],
  Health: ['health', 'doctor', 'hospital', 'medicine', 'pharmacy', 'clinic', 'medical'],
  Salary: ['salary', 'paycheck', 'wage'],
  Freelance: ['freelance', 'client', 'project'],
  Transfer: ['transfer', 'sent to', 'received from', 'upi'],
};

const determineCategory = (description) => {
  const lowerDesc = description.toLowerCase();
  
  for (const [category, keywords] of Object.entries(categories)) {
    if (keywords.some((keyword) => lowerDesc.includes(keyword))) {
      return category;
    }
  }
  
  return 'Other';
};

module.exports = {
  determineCategory,
  categories,
};
