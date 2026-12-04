const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const Message = require("../models/message.model");
const Conversation = require("../models/conversation.model");

const COOKIE_NAME = "support_token";

// Read a cookie from the Socket.IO handshake
const getCookie = (cookieHeader, cookieName) => {
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(";");

  for (const item of cookies) {
    const separatorIndex = item.indexOf("=");

    if (separatorIndex === -1) continue;

    const name = item.slice(0, separatorIndex).trim();
    const value = item.slice(separatorIndex + 1).trim();

    if (name === cookieName) {
      try {
        return decodeURIComponent(value);
      } catch {
        return null;
      }
    }
  }

  return null;
};

// Authenticate agents using the HTTP-only JWT cookie
const authenticateSocket = async (socket, next) => {
  try {
    const cookieHeader = socket.handshake.headers.cookie;
    const token = getCookie(cookieHeader, COOKIE_NAME);

    // No support cookie: connect as a customer
    if (!token) {
      socket.data.role = "customer";
      socket.data.user = null;
      return next();
    }

    // A supplied but invalid token must not become a customer session
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.sub);

    if (!user || !user.isActive) {
      return next(new Error("Authentication failed."));
    }

    if (!["admin", "agent"].includes(user.role)) {
      return next(new Error("You are not authorized to connect."));
    }

    // Database role is authoritative, not the client's role
    socket.data.role = user.role;
    socket.data.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email
    };

    next();
  } catch (error) {
    console.error("Socket authentication failed:", error.message);
    next(new Error("Invalid or expired authentication token."));
  }
};


// Count connected customers in a room
async function emitRoomUsers(io, roomId) {
  try {
    const sockets = await io.in(roomId).fetchSockets();

    const customerCount = sockets.filter(
      (client) => client.data.role === "customer"
    ).length;

    io.to(roomId).emit("roomUsers", customerCount);
  } catch (error) {
    console.error("Room users error:", error.message);
  }
}


function initializeChat(io) {
  // Authenticate every socket before allowing connection
  io.use(authenticateSocket);

  io.on("connection", (socket) => {
    const role = socket.data.role;

    console.log(
      `Connected: ${socket.id} | Role: ${role}`
    );

    if (socket.data.user) {
      console.log(
        `Authenticated agent: ${socket.data.user.email}`
      );
    }

    // Join a chat room
    socket.on("joinRoom", async (roomId) => {
      try {
        if (
          typeof roomId !== "string" ||
          !roomId.trim() ||
          roomId.length > 100
        ) {
          return;
        }

        roomId = roomId.trim();

        // Agents can join rooms from the support dashboard.
        // Customer room ownership must be enforced separately.
        if (!socket.rooms.has(roomId)) {
          await socket.join(roomId);
        }

        console.log(`${socket.id} joined ${roomId}`);

        socket.emit("roomJoined", { roomId });

        await emitRoomUsers(io, roomId);
      } catch (error) {
        console.error("Join room error:", error.message);
      }
    });


    // Leave a chat room
    socket.on("leaveRoom", async (roomId) => {
      try {
        if (
          typeof roomId !== "string" ||
          !roomId.trim() ||
          roomId.length > 100
        ) {
          return;
        }

        roomId = roomId.trim();

        if (socket.rooms.has(roomId)) {
          await socket.leave(roomId);

          console.log(`${socket.id} left ${roomId}`);

          await emitRoomUsers(io, roomId);
        }
      } catch (error) {
        console.error("Leave room error:", error.message);
      }
    });


    // Send a message
    socket.on("sendMessage", async (data) => {
      try {
        if (
          !data ||
          typeof data.roomId !== "string" ||
          typeof data.text !== "string"
        ) {
          return;
        }

        const roomId = data.roomId.trim();
        const text = data.text.trim();

        if (
          !roomId ||
          roomId.length > 100 ||
          !text ||
          text.length > 2000
        ) {
          return;
        }

        // Sender must have joined the room
        if (!socket.rooms.has(roomId)) {
          socket.emit("messageError", {
            message: "You are not connected to this chat room."
          });

          return;
        }

        // Never trust data.sender supplied by the client
        const sender =
          socket.data.role === "customer"
            ? "customer"
            : "agent";

        // Save message to MongoDB
        const newMessage = await Message.create({
          text,
          sender,
          roomId,
          time: new Date().toLocaleTimeString()
        });

        // Update conversation
        const conversation = await Conversation.findOneAndUpdate(
          { roomId },
          {
            $set: {
              lastMessage: text,
              lastMessageSender: sender,
              lastMessageTime: newMessage.createdAt,
              status: "open"
            },
            $inc: {
              messageCount: 1
            }
          },
          {
            upsert: true,
            returnDocument: "after"
          }
        );

        // Broadcast to everyone in this room
        io.to(roomId).emit("receiveMessage", newMessage);

        // Notify dashboard listeners
        io.emit("conversationUpdated", conversation);

        console.log(
          `Message received from ${sender}: ${roomId}`
        );

      } catch (error) {
        console.error("Message error:", error.message);

        socket.emit("messageError", {
          message: "Unable to send message"
        });
      }
    });


    // Typing indicator
    socket.on("typing", (roomId) => {
      if (
        typeof roomId === "string" &&
        socket.rooms.has(roomId)
      ) {
        socket.to(roomId).emit("userTyping", socket.id);
      }
    });


    // Stop typing indicator
    socket.on("stopTyping", (roomId) => {
      if (
        typeof roomId === "string" &&
        socket.rooms.has(roomId)
      ) {
        socket.to(roomId).emit("userStoppedTyping", socket.id);
      }
    });


    // Update customer count before rooms are removed
    socket.on("disconnecting", async () => {
      try {
        for (const roomId of socket.rooms) {
          if (roomId === socket.id) continue;

          const sockets = await io.in(roomId).fetchSockets();

          let customerCount = sockets.filter(
            (client) => client.data.role === "customer"
          ).length;

          // The disconnecting customer is still included
          if (socket.data.role === "customer") {
            customerCount = Math.max(0, customerCount - 1);
          }

          io.to(roomId).emit("roomUsers", customerCount);
        }
      } catch (error) {
        console.error("Disconnecting error:", error.message);
      }
    });


    socket.on("disconnect", (reason) => {
      console.log(
        `Disconnected: ${socket.id} | Reason: ${reason}`
      );
    });
  });
}

module.exports = initializeChat;
