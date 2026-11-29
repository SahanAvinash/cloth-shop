
const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");
const protectCustomer = require("../middleware/protectCustomer");
const { uploadImage } = require("../controllers/imageController");

// Customer Profile Image Upload
router.post(
  "/profile",
  protectCustomer,
  upload.single("image"),
  uploadImage
);

// Admin Product Image Upload
const protectAdmin = require("../middleware/authMiddleware");

router.post(
  "/",
  protectAdmin,
  upload.single("image"),
  uploadImage
);

module.exports = router;
