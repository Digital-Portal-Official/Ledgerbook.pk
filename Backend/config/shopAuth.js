
const jwt = require('jsonwebtoken');

const User = require('../Models/User');
const Staff = require('../Models/Staff');

const shopAuth = async (req, res, next) => {
  try {
    // 1. Get token from request headers
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Please login first. Authentication token is missing.'
      });
    }

    const token = authHeader.split(' ')[1];

    // 2. Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Find account according to role
    let user;

    if (decoded.role === 'Staff') {
      user = await Staff.findById(decoded.id);
    } else {
      user = await User.findById(decoded.id);
    }

    // 4. Check account exists
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Account not found. Please login again.'
      });
    }

    // 5. Verify role
    if (user.role !== decoded.role) {
      return res.status(401).json({
        success: false,
        message: 'Invalid account role.'
      });
    }

    // 6. Attach authenticated user to request
    req.user = {
      id: user._id,
      role: user.role,
      shopId: user.shopId || null,
      name: user.fullName || user.name
    };

    next();

  } catch (error) {
    if (
      error.name === 'TokenExpiredError' ||
      error.name === 'JsonWebTokenError'
    ) {
      return res.status(401).json({
        success: false,
        message: 'Your session is invalid or expired. Please login again.'
      });
    }

    console.error('Authentication Error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Authentication failed.'
    });
  }
};

// Role-based access control
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Please login first.'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to access this resource.'
      });
    }

    next();
  };
};

module.exports = {
  shopAuth,
  authorizeRoles
};
