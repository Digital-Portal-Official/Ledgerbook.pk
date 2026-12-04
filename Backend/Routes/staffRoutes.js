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
  }
);

// ==========================================
// 2. ADD NEW STAFF MEMBER
// Only shopkeeper can create staff accounts
// ==========================================
router.post("/", shopAuth, authorizeRoles("Dukandaar"), async (req, res) => {
  let createdStaff = null;
  let registryCreated = false;
  let registryMobile = null;

  try {
    const { name, phone, password } = req.body || {};
    const errors = {};

    const trimmedName = typeof name === "string" ? name.trim() : "";
    if (trimmedName.length < 2) {
      errors.name = "errors.staffNameInvalid";
    }

    const normalizedPhone = normalizePakistanMobile(phone);
    if (!normalizedPhone) {
      errors.phone = "errors.invalidPhone";
    }

    const passwordCheck = validatePassword(password);
    if (!passwordCheck.valid) {
      errors.password = passwordCheck.errorKey;
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        errors,
        message: "Please fix the highlighted fields.",
      });
    }

    if (!req.user.shopId) {
      return res.status(400).json({
        success: false,
        message: "Your account is not linked to a shop.",
      });
    }

    const [existingStaff, existingUser, existingRegistry] = await Promise.all([
      Staff.findOne({ phone: normalizedPhone }),
      User.findOne({ mobile: normalizedPhone }),
      MobileRegistry.findOne({ mobile: normalizedPhone }),
    ]);

    if (existingStaff || existingUser || existingRegistry) {
      return res.status(409).json({
        success: false,
        errors: { phone: "errors.phoneAlreadyRegistered" },
        message: "This mobile number is already registered.",
      });
    }

    const newStaff = new Staff({
      name: trimmedName,
      phone: normalizedPhone,
      password,
      shopId: req.user.shopId,
      role: "Staff",
    });

    await MobileRegistry.create({
      mobile: normalizedPhone,
      accountType: "Staff",
      accountId: newStaff._id,
    });

    registryCreated = true;
    registryMobile = normalizedPhone;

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

    if (createdStaff) {
      await Staff.findByIdAndDelete(createdStaff._id).catch(() => {});
    }

    if (registryCreated && registryMobile) {
      await MobileRegistry.deleteOne({
        mobile: registryMobile,
      }).catch(() => {});
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        errors: { phone: "errors.phoneAlreadyRegistered" },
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

      await MobileRegistry.deleteOne({
        $or: [
          { accountId: deletedStaff._id, accountType: "Staff" },
          { mobile: deletedStaff.phone },
        ],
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
  }
);

module.exports = router;
