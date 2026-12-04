const express = require("express");

const {
  createAdmin,
  login,
  getMe,
  logout
} = require("../controllers/auth.controller");

const {
  protect
} = require("../middleware/auth.middleware");

const router = express.Router();

// One-time initial admin setup
router.post("/create-admin", createAdmin);

// Public login
router.post("/login", login);

// Protected profile
router.get("/me", protect, getMe);

// Protected logout
router.post("/logout", protect, logout);

module.exports = router;
