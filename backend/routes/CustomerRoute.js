const express = require("express");
const router = express.Router();

const {
  registerCustomer,
  getCustomerProfile,
  updateCustomerProfile,
  changeCustomerPassword,
} = require("../controllers/CustomerController");

const protectCustomer = require("../middleware/protectCustomer");

// Customer Registration
router.post("/register", registerCustomer);

// Customer Profile
router.get("/profile", protectCustomer, getCustomerProfile);
router.put("/profile", protectCustomer, updateCustomerProfile);

// Change Password
router.put("/change-password", protectCustomer, changeCustomerPassword);

module.exports = router;