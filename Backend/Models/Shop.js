
const mongoose = require('mongoose');

const shopSchema = new mongoose.Schema(
  {
    shopId: {
      type: String,
      unique: true,
      required: true,
      trim: true
    },

    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },

    shopName: {
      type: String,
      required: true,
      trim: true
    },

    ownerName: {
      type: String,
      required: true,
      trim: true
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    shopType: {
      type: String,
      required: true,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

shopSchema.index({ shopName: 1 });

module.exports = mongoose.model('Shop', shopSchema);
