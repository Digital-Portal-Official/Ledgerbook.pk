const mongoose = require('mongoose');

const connectionRequestSchema = new mongoose.Schema(
  {
    shopId: {
      type: String,
      required: true,
      trim: true,
    },
    customerUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    respondedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: false }
);

connectionRequestSchema.index({ shopId: 1, customerUserId: 1 }, { unique: true });

module.exports = mongoose.model('ConnectionRequest', connectionRequestSchema);
