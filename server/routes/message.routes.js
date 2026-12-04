const express = require("express");

const {
  getMessages,
  getConversations,
  updateConversationStatus
} = require("../controllers/message.controller");

const {
  protect,
  authorize
} = require("../middleware/auth.middleware");

const router = express.Router();

// Customer chat history
// Customer access is temporarily public until room ownership
// verification is implemented.
router.get("/", getMessages);

// Agent/admin only: list conversations
router.get(
  "/conversations",
  protect,
  authorize("admin", "agent"),
  getConversations
);

// Agent/admin only: update conversation status
router.patch(
  "/conversations/:roomId/status",
  protect,
  authorize("admin", "agent"),
  updateConversationStatus
);

module.exports = router;
