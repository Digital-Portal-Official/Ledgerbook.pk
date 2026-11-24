const express = require('express');
const router = express.Router();
const User = require('../Models/User');
const Staff = require('../Models/Staff');
const Customer = require('../Models/Customer');

// 1. Signup Route (Dukandaar aur Customer ke liye)
router.post('/register', async (req, res) => {
  try {
    const { fullName, businessName, mobile, pin, role } = req.body;

    // Staff self-signup block
    if (role === 'Staff') {
      return res.status(403).json({ message: 'Staff khud signup nahi kar sakta. Owner se account banwayein.' });
    }

    // Check agar mobile pehle se registered hai
    const existingUser = await User.findOne({ mobile });
    if (existingUser) {
      return res.status(400).json({ message: 'Is mobile number par account pehle se maujood hai.' });
    }

    // Dukandaar ke liye naya Shop ID generate karein (ya default SHOP-101)
    const shopId = role === 'Dukandaar' ? 'SHOP-' + Math.floor(100 + Math.random() * 900) : 'SHOP-101';

    const newUser = new User({
      fullName,
      businessName: role === 'Dukandaar' ? businessName : '',
      mobile,
      pin,
      role,
      shopId
    });

    const savedUser = await newUser.save();

    // Agar Customer ne signup kiya hai toh uska Khata record bhi Customer model mein bana dein
    if (role === 'Customer') {
      const existingCustomer = await Customer.findOne({ phone: mobile });
      if (!existingCustomer) {
        await Customer.create({
          name: fullName,
          phone: mobile,
          shopId: 'SHOP-101',
          balance: 0
        });
      }
    }

    res.status(201).json({
      message: 'Account successfully ban gaya!',
      user: {
        id: savedUser._id,
        name: savedUser.fullName,
        businessName: savedUser.businessName,
        mobile: savedUser.mobile,
        role: savedUser.role,
        shopId: savedUser.shopId
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. Universal Login Route (Dukandaar, Staff, aur Customer ke liye)
router.post('/login', async (req, res) => {
  try {
    const { mobile, pin } = req.body;

    // Pehle Staff table mein check karein
    const staffMember = await Staff.findOne({ phone: mobile, pin: pin });
    if (staffMember) {
      return res.json({
        message: 'Staff login successful!',
        user: {
          id: staffMember._id,
          name: staffMember.name,
          mobile: staffMember.phone,
          role: 'Staff',
          shopId: staffMember.shopId
        }
      });
    }

    // Phir User table (Dukandaar ya Customer) mein check karein
    const user = await User.findOne({ mobile, pin });
    if (user) {
      return res.json({
        message: 'Login successful!',
        user: {
          id: user._id,
          name: user.fullName,
          businessName: user.businessName,
          mobile: user.mobile,
          role: user.role,
          shopId: user.shopId
        }
      });
    }

    res.status(401).json({ message: 'Mobile number ya 4-Digit PIN ghalat hai!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;