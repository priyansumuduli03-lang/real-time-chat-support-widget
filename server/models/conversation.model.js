const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },

    status: {
      type: String,
      enum: ["open", "pending", "closed"],
      default: "open",
      index: true
    },

    lastMessage: {
      type: String,
      default: ""
    },

    lastMessageSender: {
      type: String,
      default: ""
    },

    lastMessageTime: {
      type: Date,
      default: Date.now
    },

    messageCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "Conversation",
  conversationSchema
);
