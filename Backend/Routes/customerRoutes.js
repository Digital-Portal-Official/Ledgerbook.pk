const express = require('express');
const router = express.Router();
const Customer = require('../Models/Customer');

// Get all customers for a shop
router.get('/:shopId', async (req, res) => {
  try {
    const customers = await Customer.find({ shopId: req.params.shopId }).sort({ createdAt: -1 });
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add a new customer
router.post('/', async (req, res) => {
  try {
    const newCustomer = new Customer(req.body);
    const savedCustomer = await newCustomer.save();
    res.status(201).json(savedCustomer);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update customer balance (Len-Den transaction)
router.put('/:id', async (req, res) => {
  try {
    const updatedCustomer = await Customer.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedCustomer);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Customer ka balance update / Payment receive karne ka route (Khata settlement)
router.put('/:id/pay', async (req, res) => {
  try {
    const { amountPaid } = req.body; // Jo raqam customer ne jama karwayi
    const customer = await Customer.findById(req.params.id);
    
    if (!customer) {
      return res.status(404).json({ message: 'Customer nahi mila.' });
    }

    // Balance mein se payment minus kar dein
    customer.balance -= Number(amountPaid);
    await customer.save();

    res.json({ message: 'Payment successfully update ho gayi!', customer });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete a customer
router.delete('/:id', async (req, res) => {
  try {
    await Customer.findByIdAndDelete(req.params.id);
    res.json({ message: 'Customer deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;