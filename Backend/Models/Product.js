const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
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
  code: {
    type: String,
    required: true, // Barcode ya Item Code (e.g. #1001)
    unique: true
  },
  purchasePrice: {
    type: Number,
    required: true
  },
  salePrice: {
    type: Number,
    required: true
  },
  stock: {
    type: Number,
    required: true,
    default: 0
  },
  unit: {
    type: String,
    default: 'pcs' // e.g. kg, pcs, packets
  }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);