const express = require('express');
const router = express.Router();
const Sale = require('../Models/Sale');
const Customer = require('../Models/Customer');
const Product = require('../Models/Product');
const Staff = require('../Models/Staff');

// Get All Dashboard Analytics & Reports Data
router.get('/:shopId', async (req, res) => {
  try {
    const shopId = req.params.shopId;

    // 1. Saari sales fetch karein
    const sales = await Sale.find({ shopId });

    // 2. Total Sales aur Total Revenue calculate karein
    let totalRevenue = 0;
    let cashSalesTotal = 0;
    let udharSalesTotal = 0;

    sales.forEach(sale => {
      totalRevenue += sale.totalAmount;
      if (sale.paymentType === 'Cash') {
        cashSalesTotal += sale.totalAmount;
      } else if (sale.paymentType === 'Udhar') {
        udharSalesTotal += sale.totalAmount;
      }
    });

    // 3. Customers & Total Udhar (You'll Get / Balance)
    const customers = await Customer.find({ shopId });
    let totalUdharMarket = 0;
    customers.forEach(c => {
      if (c.balance > 0) totalUdharMarket += c.balance;
    });

    // 4. Top 5 Udhar Customers (Jinka sab se zyada balance/udhar hai)
    const topUdharCustomers = [...customers]
      .sort((a, b) => b.balance - a.balance)
      .slice(0, 5);

    // 5. Total Products & Low Stock Items
    const products = await Product.find({ shopId });
    const lowStockProducts = products.filter(p => p.stock <= 5);

    // 6. Staff Count
    const staffCount = await Staff.countDocuments({ shopId });

    res.json({
      totalSalesCount: sales.length,
      totalRevenue,
      cashSalesTotal,
      udharSalesTotal,
      totalUdharMarket,
      totalCustomers: customers.length,
      totalProducts: products.length,
      lowStockCount: lowStockProducts.length,
      staffCount,
      topUdharCustomers,
      recentSales: sales.slice(0, 10) // Last 10 activity logs
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;