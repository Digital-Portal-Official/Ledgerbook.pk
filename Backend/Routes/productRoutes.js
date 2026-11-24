const express = require('express');
const router = express.Router();
const Product = require('../Models/Product');

// 1. Get all products for a shop
router.get('/:shopId', async (req, res) => {
  try {
    const products = await Product.find({ shopId: req.params.shopId }).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. Add a new product
router.post('/', async (req, res) => {
  try {
    const { name, code, purchasePrice, salePrice, stock, unit, shopId } = req.body;

    const existingProduct = await Product.findOne({ code });
    if (existingProduct) {
      return res.status(400).json({ message: 'Is product code / barcode wala item pehle se maujood hai.' });
    }

    const newProduct = new Product({
      name,
      code,
      purchasePrice,
      salePrice,
      stock,
      unit,
      shopId: shopId || 'SHOP-101'
    });

    const savedProduct = await newProduct.save();
    res.status(201).json(savedProduct);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 3. Delete a product
router.delete('/:id', async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product successfully delete ho gaya.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;