const express = require('express');
const router = express.Router();
const Staff = require('../Models/Staff');

// 1. Get all staff members for a specific shop
router.get('/:shopId', async (req, res) => {
  try {
    const staffList = await Staff.find({ shopId: req.params.shopId }).sort({ createdAt: -1 });
    res.json(staffList);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. Owner adds a new staff member (As shown in Staff Management UI)
router.post('/', async (req, res) => {
  try {
    const { name, phone, pin, shopId } = req.body;

    // Check agar staff member pehle se maujood hai
    const existingStaff = await Staff.findOne({ phone });
    if (existingStaff) {
      return res.status(400).json({ message: 'Is phone number par staff member pehle se maujood hai.' });
    }

    const newStaff = new Staff({
      name,
      phone,
      pin,
      shopId: shopId || 'SHOP-101',
      role: 'Cashier'
    });

    const savedStaff = await newStaff.save();
    res.status(201).json(savedStaff);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 3. Owner deletes a staff member
router.delete('/:id', async (req, res) => {
  try {
    await Staff.findByIdAndDelete(req.params.id);
    res.json({ message: 'Staff member successfully remove ho gaya.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;