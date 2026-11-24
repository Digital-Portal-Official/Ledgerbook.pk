const mongoose = require('mongoose');

const billSchema = new mongoose.Schema({
  billNo: { type: String, required: true },
  shopId: { type: String, required: true },
  operatorName: { type: String, required: true }, // Who generated it (Owner/Staff)
  customerName: { type: String, default: 'Walk-in Customer' },
  items: [
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      name: String,
      qty: Number,
      price: Number
    }
  ],
  totalAmount: { type: Number, required: true },
  paymentMode: { type: String, enum: ['cash', 'khata', 'online'], required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Bill', billSchema);