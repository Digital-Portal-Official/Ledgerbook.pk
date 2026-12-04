const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const router = express.Router();

const User = require('../Models/User');
const Shop = require('../Models/Shop');
const Staff = require('../Models/Staff');
const normalizePakistanMobile = require('../Utils/Phone');
const { validatePassword } = require('../Utils/passwordPolicy');
const MobileRegistry = require('../Models/MobileRegistry');

// Generate a unique Shop ID
const generateShopId = () => {
  return `SHOP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
};

// Generate JWT Token with { id, role, shopId }
const generateToken = ({ id, role, shopId = null }) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing in environment variables.');
  }

  return jwt.sign(
    {
      id,
      role,
      shopId
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    }
  );
};

// ==========================================
// 1. REGISTER: SHOPKEEPER AND CUSTOMER
// ==========================================

router.post('/register', async (req, res) => {
  let createdUser = null;
  let createdShop = null;
  let registryCreated = false;
  let registryMobile = null;

  try {
    const {
      fullName,
      businessName,
      shopType,
      mobile,
      password,
      confirmPassword,
      role
    } = req.body;

    // Required fields validation
    if (!fullName || !mobile || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields.'
      });
    }

    // Only Customer and Dukandaar can register
    if (!['Dukandaar', 'Customer'].includes(role)) {
      return res.status(403).json({
        success: false,
        message: 'Staff cannot register themselves. Please contact your shop owner.'
      });
    }

    // Validate full name
    if (typeof fullName !== 'string' || fullName.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid full name.'
      });
    }

    // Validate Pakistani mobile number
const normalizedMobile = normalizePakistanMobile(mobile);

if (!normalizedMobile) {
  return res.status(400).json({
    success: false,
    message: 'Please enter a valid Pakistani mobile number.'
  });
}

    // Validate password using shared policy
    const passwordCheck = validatePassword(password);
    if (!passwordCheck.valid) {
      return res.status(400).json({
        success: false,
        errorKey: passwordCheck.errorKey,
        errors: { password: passwordCheck.errorKey },
        message: passwordCheck.message
      });
    }

    // Confirm password validation (when provided)
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Password and confirm password do not match.'
      });
    }

    // Shopkeeper validation
    if (role === 'Dukandaar') {
      if (
        typeof businessName !== 'string' ||
        !businessName.trim() ||
        typeof shopType !== 'string' ||
        !shopType.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: 'Shop name and shop type are required.'
        });
      }
    }

       // Check existing mobile number in User and Staff collections
    const existingUser = await User.findOne({
      mobile: normalizedMobile
    });

    const existingStaff = await Staff.findOne({
      phone: normalizedMobile
    });

    if (existingUser || existingStaff) {
      return res.status(409).json({
        success: false,
        message: 'This mobile number is already registered.'
      });
    }

    // Create new user object
    const newUser = new User({
      fullName: fullName.trim(),
      mobile: normalizedMobile,
      password,
      role,
      shopId: null
    });

    // Reserve mobile number in shared registry
    await MobileRegistry.create({
      mobile: normalizedMobile,
      accountType: role,
      accountId: newUser._id
    });

    registryCreated = true;
    registryMobile = normalizedMobile;

    // Save user account
    createdUser = await newUser.save();

    // Create separate shop for shopkeeper
    if (role === 'Dukandaar') {
      const shopId = generateShopId();

           createdShop = await Shop.create({
        shopId,
        ownerId: createdUser._id,
        shopName: businessName.trim(),
        ownerName: fullName.trim(),
        phone: normalizedMobile,
        shopType: shopType.trim()
      }); 

      // Connect owner account with their shop
      createdUser.shopId = shopId;
      await createdUser.save();
    }

    const shopId = createdShop ? createdShop.shopId : null;
    const shopName = createdShop ? createdShop.shopName : null;

    const token = generateToken({
      id: createdUser._id,
      role: createdUser.role,
      shopId
    });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: {
        id: createdUser._id,
        fullName: createdUser.fullName,
        name: createdUser.fullName,
        mobile: createdUser.mobile,
        role: createdUser.role,
        shopId,
        shopName
      }
    });

   } catch (error) {

    // Remove shop if registration fails
    if (createdShop) {
      await Shop.findByIdAndDelete(createdShop._id).catch(() => {});
    }

    // Remove user account if registration fails
    if (createdUser) {
      await User.findByIdAndDelete(createdUser._id).catch(() => {});
    }

    // Release reserved mobile number if registration fails
    if (registryCreated && registryMobile) {
      await MobileRegistry.deleteOne({
        mobile: registryMobile
      }).catch(() => {});
    }

    console.error('Registration Error:', error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This mobile number or shop record already exists.'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.'
    });
   }
});

// ==========================================
// 2. LOGIN: SHOPKEEPER AND CUSTOMER
// ==========================================


router.post('/login', async (req, res) => {
  try {
    const { mobile, password } = req.body;

    if (!mobile || !password) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number and password are required.'
      });
    }
        const normalizedMobile = normalizePakistanMobile(mobile);

    if (!normalizedMobile) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid Pakistani mobile number.'
      });
    }

    // 1. First check Owner / Customer
   const user = await User.findOne({
     mobile: normalizedMobile,
   }).select("+password");

    if (user) {
      const isPasswordCorrect = await user.comparePassword(password);

      if (!isPasswordCorrect) {
        return res.status(401).json({
          success: false,
         message: 'Incorrect password. Please try again.'
        });
      }

      let shopId = null;
      let shopName = null;
      let jwtShopId = null;

      if (user.role === 'Dukandaar') {
        const shop = await Shop.findOne({ ownerId: user._id });
        shopId = shop ? shop.shopId : user.shopId || null;
        shopName = shop ? shop.shopName : null;
        jwtShopId = shopId;
      } else if (user.role === 'Customer') {
        shopId = null;
        shopName = null;
        jwtShopId = null;
      }

      const token = generateToken({
        id: user._id,
        role: user.role,
        shopId: jwtShopId
      });

      return res.status(200).json({
        success: true,
        message: 'Login successful!',
        token,
        user: {
          id: user._id,
          fullName: user.fullName,
          name: user.fullName,
          mobile: user.mobile,
          role: user.role,
          shopId,
          shopName
        }
      });
    }

    // 2. If not found, check Staff collection
    const staff = await Staff.findOne({
      phone: normalizedMobile
    }).select('+password');

   if (!staff) {
  return res.status(404).json({
    success: false,
    message: 'This mobile number is not registered. Please sign up first.'
  });
}

    // 3. Verify Staff password
    const isPasswordCorrect = await staff.comparePassword(password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect password. Please try again.'
      });
    }
          
    const staffShop = await Shop.findOne({ shopId: staff.shopId }).select('shopName');

    // 4. Generate Staff JWT
    const token = generateToken({
      id: staff._id,
      role: staff.role,
      shopId: staff.shopId
    });

    return res.status(200).json({
      success: true,
      message: 'Staff login successful!',
      token,
      user: {
        id: staff._id,
        fullName: staff.name,
        name: staff.name,
        mobile: staff.phone,
        role: staff.role,
        shopId: staff.shopId,
        shopName: staffShop ? staffShop.shopName : null
      }
    });

  } catch (error) {
    console.error('Login Error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Login failed. Please try again.'
    });
  }
});


module.exports = router;
