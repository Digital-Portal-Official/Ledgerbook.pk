const express = require("express");
const router = express.Router();

const Staff = require("../Models/Staff");
const { shopAuth, authorizeRoles } = require("../config/shopAuth");

// ==========================================
// 1. GET STAFF MEMBERS
// Owner can only see their own shop staff
// ==========================================

router.get(
  "/:shopId",
  shopAuth,
  authorizeRoles("Dukandaar"),
  async (req, res) => {
    try {
      if (req.params.shopId !== req.user.shopId) {
        return res.status(403).json({
          success: false,
          message: "You cannot access another shop staff list.",
        });
      }

      const staffList = await Staff.find({
        shopId: req.user.shopId,
      })
        .select("-password")
        .sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        staff: staffList,
      });
    } catch (error) {
      console.error("Get Staff Error:", error.message);

      return res.status(500).json({
        success: false,
        message: "Unable to load staff members.",
      });
    }
  },
);

// ==========================================
// 2. ADD NEW STAFF MEMBER
// Only shopkeeper can create staff accounts
// ==========================================


router.post("/", shopAuth, authorizeRoles("Dukandaar"), async (req, res) => {
  try {
    const { name, phone, password } = req.body;

    // 1. Check required fields
    if (!name || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, phone and password are required.",
      });
    }

    // 2. Validate Pakistani mobile number
    const phoneRegex = /^\+923\d{9}$/;

    if (!phoneRegex.test(phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid Pakistani mobile number.",
      });
    }

    // 3. Validate password
    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters.",
      });
    }

    // 4. Check shop connection
    if (!req.user.shopId) {
      return res.status(400).json({
        success: false,
        message: "Your account is not linked to a shop.",
      });
    }

    // 5. Check duplicate mobile number
    const existingStaff = await Staff.findOne({
      phone: phone.trim(),
    });

    if (existingStaff) {
      return res.status(409).json({
        success: false,
        message: "This mobile number is already registered.",
      });
    }

    // 6. Create staff account
    const newStaff = new Staff({
      name: name.trim(),
      phone: phone.trim(),
      password,
      shopId: req.user.shopId,
      role: "Staff",
    });

    const savedStaff = await newStaff.save();

    const staffResponse = savedStaff.toObject();
    delete staffResponse.password;

    return res.status(201).json({
      success: true,
      message: "Staff member successfully added!",
      staff: staffResponse,
    });

  } catch (error) {
    console.error("Add Staff Error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This mobile number is already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Staff account could not be created.",
    });
  }
});


// ==========================================
// 3. DELETE STAFF MEMBER
// Owner can delete only their own shop staff
// ==========================================

router.delete(
  "/:id",
  shopAuth,
  authorizeRoles("Dukandaar"),
  async (req, res) => {
    try {
      const deletedStaff = await Staff.findOneAndDelete({
        _id: req.params.id,
        shopId: req.user.shopId,
      });

      if (!deletedStaff) {
        return res.status(404).json({
          success: false,
          message: "Staff member not found.",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Staff member successfully removed.",
      });
    } catch (error) {
      console.error("Delete Staff Error:", error.message);

      return res.status(500).json({
        success: false,
        message: "Unable to delete staff member.",
      });
    }
  },
);

module.exports = router;
