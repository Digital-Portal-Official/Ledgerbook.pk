const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema(
  {
    shopId: {
      type: String,
      required: true,
      trim: true,
    },
    invoiceNumber: {
      type: String,
      required: true,
      trim: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      default: null,
    },
    customerName: {
      type: String,
      default: 'Walk-in Customer',
      trim: true,
    },
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        name: String,
        code: String,
        qty: Number,
        price: Number,
        total: Number,
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentType: {
      type: String,
      enum: ['Cash', 'Udhar'],
      required: true,
    },
    createdBy: {
      type: String,
      required: true,
    },
    createdByRole: {
      type: String,
      enum: ['Dukandaar', 'Staff'],
      default: 'Dukandaar',
    },
  },
  { timestamps: true }
);

saleSchema.index({ shopId: 1, createdAt: -1 });
saleSchema.index({ shopId: 1, invoiceNumber: 1 }, { unique: true });

module.exports = mongoose.model('Sale', saleSchema);
