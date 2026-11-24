const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema({
  shopId: {
    type: String,
    required: true,
    default: 'SHOP-101'
  },
  invoiceNumber: {
    type: String,
    required: true
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    default: null // Walk-in cash customer ke liye null ho sakta hai
  },
  customerName: {
    type: String,
    default: 'Walk-in Customer'
  },
  items: [
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      name: String,
      code: String,
      qty: Number,
      price: Number,
      total: Number
    }
  ],
  totalAmount: {
    type: Number,
    required: true
  },
  paymentType: {
    type: String,
    enum: ['Cash', 'Udhar'],
    required: true
  },
  createdBy: {
    type: String,
    required: true // e.g., 'Ali Hamza (Owner)' ya 'Zain Abbas (Cashier)'
  },
  createdByRole: {
    type: String,
    enum: ['Dukandaar', 'Staff'],
    default: 'Dukandaar'
  }
}, { timestamps: true });

module.exports = mongoose.model('Sale', saleSchema);