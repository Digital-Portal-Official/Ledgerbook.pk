const express = require('express');
const router = express.Router();
const Bill = require('../Models/Bill');
const Product = require('../Models/Product');

// Save Bill & Update Stock
router.post('/', async (req, res) => {
  try {
    const { billNo, shopId, operatorName, customerName, items, totalAmount, paymentMode } = req.body;

    // 1. Save Bill
    const newBill = new Bill({
      billNo, shopId, operatorName, customerName, items, totalAmount, paymentMode
    });
    const savedBill = await newBill.save();

    // 2. Automatically deduct stock quantities
    for (let item of items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.qty }
      });
    }

    res.status(201).json({ message: 'Bill saved & stock updated successfully', savedBill });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;