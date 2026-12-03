const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const router = express.Router();

const User = require('../Models/User');
const Shop = require('../Models/Shop');
const Staff = require('../Models/Staff');

// Generate a unique Shop ID
const generateShopId = () => {
  return `SHOP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
};

// Generate JWT Token
const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing in environment variables.');
  }

  return jwt.sign(
    {
      id: user._id,
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    }
  );
};

// ==========================================
// 1. REGISTER: SHOPKEEPER AND CUSTOMER
// ==========================================

router.post('/register', async (req, res) => {
  let createdUser = null;

  try {
    const {
      fullName,
      businessName,
      shopType,
      mobile,
      password,
      confirmPassword,
      role
    } = req.body;

    // Required fields validation
    if (!fullName || !mobile || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields.'
      });
    }

    // Only Customer and Dukandaar can register
    if (!['Dukandaar', 'Customer'].includes(role)) {
      return res.status(403).json({
        success: false,
        message: 'Staff cannot register themselves. Please contact your shop owner.'
      });
    }

    // Validate full name
    if (typeof fullName !== 'string' || fullName.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid full name.'
      });
    }

    // Validate Pakistani mobile number
const mobileRegex = /^\+923\d{9}$/;

if (!mobileRegex.test(mobile)) {
  return res.status(400).json({
    success: false,
    message: 'Please enter a valid Pakistani mobile number.'
  });
}

    // Validate password
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must contain at least 8 characters.'
      });
    }

    // Confirm password validation (when provided)
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Password and confirm password do not match.'
      });
    }

    // Shopkeeper validation
    if (role === 'Dukandaar') {
      if (
        typeof businessName !== 'string' ||
        !businessName.trim() ||
        typeof shopType !== 'string' ||
        !shopType.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: 'Shop name and shop type are required.'
        });
      }
    }

    // Check existing mobile number
    const existingUser = await User.findOne({ mobile });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'This mobile number is already registered.'
      });
    }

    // Create user account
    const newUser = new User({
      fullName: fullName.trim(),
      mobile,
      password,
      role,
      shopId: null
    });

    createdUser = await newUser.save();

    // Create separate shop for shopkeeper
    if (role === 'Dukandaar') {
      const shopId = generateShopId();

      await Shop.create({
        shopId,
        ownerId: createdUser._id,
        shopName: businessName.trim(),
        ownerName: fullName.trim(),
        phone: mobile,
        shopType: shopType.trim()
      });

      // Connect owner account with their shop
      createdUser.shopId = shopId;
      await createdUser.save();
    }

    const token = generateToken(createdUser);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: {
        id: createdUser._id,
        fullName: createdUser.fullName,
        mobile: createdUser.mobile,
        role: createdUser.role,
        shopId: createdUser.shopId
      }
    });

  } catch (error) {
    // Roll back newly created account if shop creation fails
    if (createdUser) {
      await User.findByIdAndDelete(createdUser._id).catch(() => {});
    }

    console.error('Registration Error:', error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This mobile number or shop record already exists.'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.'
    });
  }
});

// ==========================================
// 2. LOGIN: SHOPKEEPER AND CUSTOMER
// ==========================================


router.post('/login', async (req, res) => {
  try {
    const { mobile, password } = req.body;

    if (!mobile || !password) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number and password are required.'
      });
    }

    // 1. First check Owner / Customer
    const user = await User.findOne({ mobile }).select('+password');

    if (user) {
      const isPasswordCorrect = await user.comparePassword(password);

      if (!isPasswordCorrect) {
        return res.status(401).json({
          success: false,
          message: 'Invalid mobile number or password.'
        });
      }

      const token = generateToken(user);

      return res.status(200).json({
        success: true,
        message: 'Login successful!',
        token,
        user: {
          id: user._id,
          fullName: user.fullName,
          mobile: user.mobile,
          role: user.role,
          shopId: user.shopId
        }
      });
    }

    // 2. If not found, check Staff collection
    const staff = await Staff.findOne({
      phone: mobile
    }).select('+password');

    if (!staff) {
      return res.status(401).json({
        success: false,
        message: 'Invalid mobile number or password.'
      });
    }

    // 3. Verify Staff password
    const isPasswordCorrect = await staff.comparePassword(password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Invalid mobile number or password.'
      });
    }
          
    // 4. Generate Staff JWT
    const token = generateToken(staff);

    return res.status(200).json({
      success: true,
      message: 'Staff login successful!',
      token,
      user: {
        id: staff._id,
        name: staff.name,
        fullName: staff.name,
        mobile: staff.phone,
        role: staff.role,
        shopId: staff.shopId
      }
    });

  } catch (error) {
    console.error('Login Error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Login failed. Please try again.'
    });
  }
});


module.exports = router;
