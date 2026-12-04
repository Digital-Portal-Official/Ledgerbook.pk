
const mongoose = require("mongoose");

const mobileRegistrySchema = new mongoose.Schema(
  {
    mobile: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    accountType: {
      type: String,
      required: true,
      enum: ["Customer", "Dukandaar", "Staff"],
    },

    accountId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "MobileRegistry",
  mobileRegistrySchema
);
