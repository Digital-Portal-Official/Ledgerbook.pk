const mongoose = require('mongoose');
const normalizePakistanMobile = require('../Utils/Phone');

const customerSchema = new mongoose.Schema(
  {
    shopId: {
      type: String,
      required: true,
      trim: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      default: '',
      trim: true,
    },
    balance: {
      type: Number,
      required: true,
      default: 0, // Positive = customer owes shop (debit), Negative = shop owes customer (credit)
    },
  },
  { timestamps: true }
);

customerSchema.pre('validate', function () {
  if (this.phone) {
    const normalized = normalizePakistanMobile(this.phone);
    if (!normalized) {
      this.invalidate('phone', 'Please enter a valid Pakistani mobile number.');
    } else {
      this.phone = normalized;
    }
  }
});

customerSchema.index({ shopId: 1, phone: 1 }, { unique: true });

module.exports = mongoose.model('Customer', customerSchema);
