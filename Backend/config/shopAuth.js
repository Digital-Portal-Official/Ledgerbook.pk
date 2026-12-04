const jwt = require('jsonwebtoken');

const User = require('../Models/User');
const Staff = require('../Models/Staff');
const Shop = require('../Models/Shop');

const shopAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Please login first. Authentication token is missing.',
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    let account = null;
    if (decoded.role === 'Staff') {
      account = await Staff.findById(decoded.id);
    } else {
      account = await User.findById(decoded.id);
    }

    if (!account) {
      return res.status(401).json({
        success: false,
        message: 'Account not found. Please login again.',
      });
    }

    if (account.role !== decoded.role) {
      return res.status(401).json({
        success: false,
        message: 'Invalid account role.',
      });
    }

    let resolvedShopId = null;

    if (account.role === 'Dukandaar') {
      const shop = await Shop.findOne({ ownerId: account._id }).select('shopId');
      resolvedShopId = shop ? shop.shopId : account.shopId || null;
    } else if (account.role === 'Staff') {
      resolvedShopId = account.shopId || null;
    } else if (account.role === 'Customer') {
      resolvedShopId = decoded.shopId || null;
    }

    req.user = {
      id: account._id,
      role: account.role,
      shopId: resolvedShopId,
    };

    next();
  } catch (error) {
    if (
      error.name === 'TokenExpiredError' ||
      error.name === 'JsonWebTokenError'
    ) {
      return res.status(401).json({
        success: false,
        message: 'Your session is invalid or expired. Please login again.',
      });
    }

    console.error('Authentication Error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Authentication failed.',
    });
  }
};

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Please login first.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to access this resource.',
      });
    }

    next();
  };
};

module.exports = {
  shopAuth,
  authorizeRoles,
};
