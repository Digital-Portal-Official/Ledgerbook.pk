const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config(); // Yeh .env file ko load karega

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Database Connection
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
  .then(() => console.log('🟢 MongoDB Connected Successfully!'))
  .catch((err) => console.error('🔴 MongoDB Connection Error:', err.message));

// Customer Routes
const customerRoutes = require('./Routes/customerRoutes');
app.use('/api/customers', customerRoutes);
// Auth Routes
const authRoutes = require('./Routes/authRoutes');
app.use('/api/auth', authRoutes);
// Staff Routes
const staffRoutes = require('./Routes/staffRoutes');
app.use('/api/staff', staffRoutes);
// Product Routes
const productRoutes = require('./Routes/productRoutes');
app.use('/api/products', productRoutes);
// Sale & POS Routes
const saleRoutes = require('./Routes/saleRoutes');
app.use('/api/sales', saleRoutes);
// Reports & Analytics Routes
const reportRoutes = require('./Routes/reportRoutes');
app.use('/api/reports', reportRoutes);

// Test Route
app.get('/', (req, res) => {
  res.json({ message: 'LedgerBook.pk Backend API is running successfully!' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});