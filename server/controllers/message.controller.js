const Message = require("../models/message.model");
const Conversation = require("../models/conversation.model");

const ALLOWED_STATUSES = ["open", "pending", "closed"];

// Get messages for a specific room
const getMessages = async (req, res) => {
  try {
    const { roomId } = req.query;

    if (
      typeof roomId !== "string" ||
      !roomId.trim() ||
      roomId.length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid roomId is required"
      });
    }

    const messages = await Message.find({
      roomId: roomId.trim()
    })
      .sort({ createdAt: 1 })
      .limit(100)
      .lean();

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      count: messages.length,
      messages
    });

  } catch (error) {
    console.error("Error fetching messages:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch messages"
    });
  }
};


// Get all conversations
// Protected by message.routes.js
const getConversations = async (req, res) => {
  try {
    const { status } = req.query;

    if (
      status &&
      !ALLOWED_STATUSES.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation status"
      });
    }

    const filter = status ? { status } : {};

    const conversations = await Conversation.find(filter)
      .sort({ lastMessageTime: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: conversations.length,
      conversations
    });

  } catch (error) {
    console.error(
      "Error fetching conversations:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch conversations"
    });
  }
};


// Update conversation status
// Protected by message.routes.js
const updateConversationStatus = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { status } = req.body;

    if (
      typeof roomId !== "string" ||
      !roomId.trim() ||
      roomId.length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid roomId is required"
      });
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Use open, pending, or closed."
      });
    }

    const conversation = await Conversation.findOneAndUpdate(
      { roomId: roomId.trim() },
      { $set: { status } },
      {
        new: true,
        runValidators: true
      }
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found"
      });
    }

    // Notify connected clients
    const io = req.app.get("io");

    if (io) {
      io.emit("conversationUpdated", conversation);
    }

    return res.status(200).json({
      success: true,
      message: "Conversation status updated successfully",
      conversation
    });

  } catch (error) {
    console.error(
      "Error updating conversation status:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update conversation status"
    });
  }
};


module.exports = {
  getMessages,
  getConversations,
  updateConversationStatus
};
