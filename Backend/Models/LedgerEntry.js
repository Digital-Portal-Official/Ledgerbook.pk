const mongoose = require('mongoose');

const ledgerEntrySchema = new mongoose.Schema(
  {
    shopId: {
      type: String,
      required: true,
      trim: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    type: {
      type: String,
      enum: ['bill', 'udhar', 'payment'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: [0.01, 'Amount must be a positive number'],
    },
    direction: {
      type: String,
      enum: ['debit', 'credit'],
      required: true,
    },
    salesId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Sale',
      default: null,
    },
    note: {
      type: String,
      default: '',
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

ledgerEntrySchema.index({ shopId: 1, customerId: 1, createdAt: -1 });
ledgerEntrySchema.index({ shopId: 1, createdAt: -1 });

module.exports = mongoose.model('LedgerEntry', ledgerEntrySchema);
