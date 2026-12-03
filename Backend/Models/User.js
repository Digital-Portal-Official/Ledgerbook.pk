
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true
    },

    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
      unique: true,
      trim: true
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false
    },

    role: {
      type: String,
      enum: ['Dukandaar', 'Customer'],
      required: true
    },

    // Customer signup par shop assign nahi hogi.
    // Shopkeeper ki shop alag Shop model mein save hogi.
    shopId: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Password save hone se pehle hash hoga.
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  this.password = await bcrypt.hash(this.password, 12);
});

// Login ke waqt password verify karne ka method.
userSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
