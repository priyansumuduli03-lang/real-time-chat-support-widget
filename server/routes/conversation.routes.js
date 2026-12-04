const express = require("express");
const Conversation = require("../models/conversation.model");

const router = express.Router();

// Allowed conversation statuses
const VALID_STATUSES = ["open", "pending", "closed"];

// GET all conversations or filter by status
router.get("/", async (req, res) => {
  try {
    const { status } = req.query;

    // Validate status if provided
    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation status"
      });
    }

    const filter = status ? { status } : {};

    const conversations = await Conversation.find(filter)
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      total: conversations.length,
      conversations
    });

  } catch (error) {
    console.error("Fetch conversations error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch conversations"
    });
  }
});

// UPDATE conversation status
router.patch("/:roomId/status", async (req, res) => {
  try {
    const { roomId } = req.params;
    const { status } = req.body;

    // Validate status
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Use open, pending, or closed."
      });
    }

    // Find and update conversation
    const conversation = await Conversation.findOneAndUpdate(
      { roomId },
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Conversation status updated successfully",
      conversation
    });

  } catch (error) {
    console.error("Update conversation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update conversation status"
    });
  }
});

module.exports = router;
