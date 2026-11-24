const express = require('express');
const router = express.Router();
const Sale = require('../Models/Sale');
const Product = require('../Models/Product');
const Customer = require('../Models/Customer');

// 1. Get all sales / invoices for a shop
router.get('/:shopId', async (req, res) => {
  try {
    const sales = await Sale.find({ shopId: req.params.shopId }).sort({ createdAt: -1 });
    res.json(sales);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. Get specific customer's khata / purchase history (For Customer Portal)
router.get('/customer/:customerId', async (req, res) => {
  try {
    const sales = await Sale.find({ customerId: req.params.customerId }).sort({ createdAt: -1 });
    res.json(sales);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 3. Create a new POS Bill (Cash ya Udhar)
router.post('/', async (req, res) => {
  try {
    const {
      shopId,
      customerId,
      customerName,
      items,
      totalAmount,
      paymentType,
      createdBy,
      createdByRole
    } = req.body;

    // Auto Invoice Number generate karein (e.g. INV-170123456)
    const invoiceNumber = 'INV-' + Math.floor(100000 + Math.random() * 900000);

    const newSale = new Sale({
      shopId: shopId || 'SHOP-101',
      invoiceNumber,
      customerId: customerId || null,
      customerName: customerName || 'Walk-in Customer',
      items,
      totalAmount,
      paymentType,
      createdBy: createdBy || 'Owner',
      createdByRole: createdByRole || 'Dukandaar'
    });

    const savedSale = await newSale.save();

    // Har item ka stock database se minus karein
    for (const item of items) {
      if (item.productId) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: -item.qty }
        });
      }
    }

    // Agar bill 'Udhar' par bana hai toh Customer ka Khata Balance barha dein
    if (paymentType === 'Udhar' && customerId) {
      await Customer.findByIdAndUpdate(customerId, {
        $inc: { balance: totalAmount }
      });
    }

    res.status(201).json(savedSale);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;