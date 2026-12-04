
const express = require('express');
const router = express.Router();

const Sale = require('../Models/Sale');
const Product = require('../Models/Product');
const Customer = require('../Models/Customer');
const User = require('../Models/User');
const Staff = require('../Models/Staff');

const { shopAuth, authorizeRoles } = require('../config/shopAuth');

// ==========================================
// 1. GET ALL SALES
// Owner and Staff can view their own shop sales
// ==========================================

router.get(
  '/:shopId',
  shopAuth,
  authorizeRoles('Dukandaar', 'Staff'),
  async (req, res) => {
    try {
      if (req.params.shopId !== req.user.shopId) {
        return res.status(403).json({
          message: 'You cannot access another shop sales.'
        });
      }

      const sales = await Sale.find({
        shopId: req.user.shopId
      }).sort({ createdAt: -1 });

      return res.status(200).json(sales);

    } catch (err) {
      console.error('Get Sales Error:', err.message);

      return res.status(500).json({
        message: 'Unable to load sales.'
      });
    }
  }
);

// ==========================================
// 2. GET CUSTOMER PURCHASE HISTORY
// Owner and Staff can view their own shop customer history
// ==========================================

router.get(
  '/customer/:customerId',
  shopAuth,
  authorizeRoles('Dukandaar', 'Staff'),
  async (req, res) => {
    try {
      const customer = await Customer.findOne({
        _id: req.params.customerId,
        shopId: req.user.shopId
      });

      if (!customer) {
        return res.status(404).json({
          message: 'Customer not found in your shop.'
        });
      }

      const sales = await Sale.find({
        customerId: customer._id,
        shopId: req.user.shopId
      }).sort({ createdAt: -1 });

      return res.status(200).json(sales);

    } catch (err) {
      console.error('Customer Sales Error:', err.message);

      return res.status(500).json({
        message: 'Unable to load customer purchase history.'
      });
    }
  }
);

// ==========================================
// 3. CREATE POS BILL
// Owner and Staff can create bills for their own shop
// ==========================================

router.post(
  '/',
  shopAuth,
  authorizeRoles('Dukandaar', 'Staff'),
  async (req, res) => {
    const updatedProducts = [];
    let savedSale = null;

    try {
      const {
        customerId,
        customerName,
        items,
        totalAmount,
        paymentType
      } = req.body;

      const shopId = req.user.shopId;

      if (!shopId) {
        return res.status(400).json({
          message: 'Your account is not linked to a shop.'
        });
      }

      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          message: 'Please add at least one product.'
        });
      }

      const amount = Number(totalAmount);

      if (!Number.isFinite(amount) || amount <= 0) {
        return res.status(400).json({
          message: 'Please enter a valid bill amount.'
        });
      }

      if (!['Cash', 'Udhar'].includes(paymentType)) {
        return res.status(400).json({
          message: 'Invalid payment type.'
        });
      }

      if (paymentType === 'Udhar' && !customerId) {
        return res.status(400).json({
          message: 'Please select a customer for an Udhar bill.'
        });
      }

      // Verify customer belongs to the authenticated shop
      let customer = null;

      if (customerId) {
        customer = await Customer.findOne({
          _id: customerId,
          shopId
        });

        if (!customer) {
          return res.status(404).json({
            message: 'Customer not found in your shop.'
          });
        }
      }

      // Validate quantities and collect product quantities
      const productQuantities = new Map();

      for (const item of items) {
        const qty = Number(item.qty);

        if (!Number.isFinite(qty) || qty <= 0) {
          return res.status(400).json({
            message: 'Every product must have a valid quantity.'
          });
        }

        if (item.productId) {
          const productId = String(item.productId);

          productQuantities.set(
            productId,
            (productQuantities.get(productId) || 0) + qty
          );
        }
      }

      // Verify every product belongs to this shop
      const productIds = [...productQuantities.keys()];

      const products = await Product.find({
        _id: { $in: productIds },
        shopId
      });

      if (products.length !== productIds.length) {
        return res.status(400).json({
          message: 'One or more products do not belong to your shop.'
        });
      }

      // Check available stock
      for (const product of products) {
        const requiredQty = productQuantities.get(
          String(product._id)
        );

        if (product.stock < requiredQty) {
          return res.status(400).json({
            message: `Insufficient stock for ${product.name}.`
          });
        }
      }

      // Generate invoice number
      const invoiceNumber =
        'INV-' + Math.floor(100000 + Math.random() * 900000);

      // Resolve authenticated operator display name
      let operatorName = req.user.role;
      if (req.user.role === 'Staff') {
        const staffAccount = await Staff.findById(req.user.id).select('name');
        if (staffAccount) operatorName = staffAccount.name;
      } else {
        const userAccount = await User.findById(req.user.id).select('fullName');
        if (userAccount) operatorName = userAccount.fullName;
      }

      // Create sale using authenticated account information
      const newSale = new Sale({
        shopId,
        invoiceNumber,
        customerId: customer ? customer._id : null,
        customerName: customer
          ? customer.name
          : (customerName || 'Walk-in Customer'),
        items,
        totalAmount: amount,
        paymentType,
        createdBy: operatorName,
        createdByRole: req.user.role
      });

      savedSale = await newSale.save();

      // Deduct stock safely
      for (const [productId, qty] of productQuantities) {
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: productId,
            shopId,
            stock: { $gte: qty }
          },
          {
            $inc: { stock: -qty }
          },
          { new: true }
        );

        if (!updatedProduct) {
          throw new Error(
            'Stock changed during billing. Please refresh and try again.'
          );
        }

        updatedProducts.push({ productId, qty });
      }

      // Increase customer balance for Udhar bills
      if (paymentType === 'Udhar' && customer) {
        await Customer.findOneAndUpdate(
          {
            _id: customer._id,
            shopId
          },
          {
            $inc: { balance: amount }
          }
        );
      }

      return res.status(201).json(savedSale);

    } catch (err) {
      console.error('Create Sale Error:', err.message);

      // Restore stock if billing fails
      for (const product of updatedProducts) {
        await Product.findOneAndUpdate(
          {
            _id: product.productId,
            shopId: req.user.shopId
          },
          {
            $inc: { stock: product.qty }
          }
        ).catch(() => {});
      }

      // Remove incomplete sale
      if (savedSale) {
        await Sale.findByIdAndDelete(savedSale._id).catch(() => {});
      }

      return res.status(400).json({
        message: err.message || 'Unable to create bill.'
      });
    }
  }
);

module.exports = router;
