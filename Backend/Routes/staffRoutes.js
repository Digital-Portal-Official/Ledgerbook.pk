const express = require("express");
const router = express.Router();

const Staff = require("../Models/Staff");
const User = require("../Models/User");
const MobileRegistry = require("../Models/MobileRegistry");
const normalizePakistanMobile = require("../Utils/Phone");
const { validatePassword } = require("../Utils/passwordPolicy");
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

// ==========================================
// 2. ADD NEW STAFF MEMBER
// Only shopkeeper can create staff accounts
// ==========================================

router.post("/", shopAuth, authorizeRoles("Dukandaar"), async (req, res) => {
  let createdStaff = null;
  let registryCreated = false;
  let registryMobile = null;

  try {
    const { name, phone, password } = req.body;

    // 1. Check required fields
    if (!name || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, phone and password are required.",
      });
    }

    // 2. Validate name
    if (typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid name.",
      });
    }

    // 3. Normalize and validate Pakistani mobile number
    const normalizedPhone = normalizePakistanMobile(phone);

    if (!normalizedPhone) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid Pakistani mobile number.",
      });
    }

    // 4. Validate password using shared policy
    const passwordCheck = validatePassword(password);
    if (!passwordCheck.valid) {
      return res.status(400).json({
        success: false,
        errorKey: passwordCheck.errorKey,
        errors: { password: passwordCheck.errorKey },
        message: passwordCheck.message,
      });
    }

    // 5. Check shop connection
    if (!req.user.shopId) {
      return res.status(400).json({
        success: false,
        message: "Your account is not linked to a shop.",
      });
    }

    // 6. Check duplicate mobile number in Staff and User collections
    const existingStaff = await Staff.findOne({
      phone: normalizedPhone,
    });

    const existingUser = await User.findOne({
      mobile: normalizedPhone,
    });

    if (existingStaff || existingUser) {
      return res.status(409).json({
        success: false,
        message: "This mobile number is already registered.",
      });
    }

    // 7. Create staff account object
    const newStaff = new Staff({
      name: name.trim(),
      phone: normalizedPhone,
      password,
      shopId: req.user.shopId,
      role: "Staff",
    });

    // 8. Reserve mobile number in shared registry
    await MobileRegistry.create({
      mobile: normalizedPhone,
      accountType: "Staff",
      accountId: newStaff._id,
    });

    registryCreated = true;
    registryMobile = normalizedPhone;

    // 9. Save staff account
    createdStaff = await newStaff.save();

    const staffResponse = createdStaff.toObject();
    delete staffResponse.password;

    return res.status(201).json({
      success: true,
      message: "Staff member successfully added!",
      staff: staffResponse,
    });

  } catch (error) {
    console.error("Add Staff Error:", error.message);

    // Remove staff account if creation fails
    if (createdStaff) {
      await Staff.findByIdAndDelete(createdStaff._id).catch(() => {});
    }

    // Release reserved mobile number if creation fails
    if (registryCreated && registryMobile) {
      await MobileRegistry.deleteOne({
        mobile: registryMobile,
      }).catch(() => {});
    }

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

      // Remove staff mobile number from shared registry
      await MobileRegistry.deleteOne({
        accountId: deletedStaff._id,
        accountType: "Staff",
      });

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
