const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  businessName: {
    type: String,
    default: '' // Sirf Dukandaar ke liye use hoga
  },
  mobile: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  pin: {
    type: String,
    required: true // 4-Digit PIN
  },
  role: {
    type: String,
    enum: ['Dukandaar', 'Customer'],
    required: true
  },
  shopId: {
    type: String,
    default: 'SHOP-101'
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);