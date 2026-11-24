const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  shopId: {
    type: String,
    required: true,
    default: 'SHOP-101'
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true
  },
  address: {
    type: String,
    default: ''
  },
  balance: {
    type: Number,
    required: true,
    default: 0 // Positive = Customer ne Dene hain (Debit), Negative = Lena hai (Credit)
  }
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);