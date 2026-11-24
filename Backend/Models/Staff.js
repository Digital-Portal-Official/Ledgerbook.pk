const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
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
    required: true,
    unique: true,
    trim: true
  },
  pin: {
    type: String,
    required: true // 4-Digit PIN for staff login
  },
  role: {
    type: String,
    default: 'Cashier'
  }
}, { timestamps: true });

module.exports = mongoose.model('Staff', staffSchema);