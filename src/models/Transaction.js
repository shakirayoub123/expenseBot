const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    discordUserId: {
      type: String,
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      get: v => (v / 100),
      set: v => Math.round(v * 100)
    },
    type: {
      type: String,
      enum: ['income', 'expense'],
      required: true,
      default: 'expense',
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      default: 'Other',
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true }
  }
);

const Transaction = mongoose.model('Transaction', transactionSchema);

module.exports = Transaction;
