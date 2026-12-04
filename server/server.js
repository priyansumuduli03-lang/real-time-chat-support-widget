const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const connectDB = require("./config/db");
const initializeChat = require("./sockets/chat.socket");

const messageRoutes = require("./routes/message.routes");
const conversationRoutes = require("./routes/conversation.routes");
const authRoutes = require("./routes/auth.routes");

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;

// Trust the hosting platform's reverse proxy.
// Required for secure cookies when deployed behind HTTPS.
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// Allowed frontend origins
const allowedOrigins = (
  process.env.CLIENT_URL || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Shared CORS configuration
const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests without an Origin header, such as health checks.
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(
      new Error(`Origin ${origin} is not allowed by CORS`)
    );
  },
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

// Express middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

// Socket.IO configuration
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE"]
  }
});

// Make Socket.IO available to controllers
app.set("io", io);

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Chat Support Server is Running",
    environment: process.env.NODE_ENV || "development"
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/conversations", conversationRoutes);

// Initialize Socket.IO events
initializeChat(io);

// Start server after MongoDB connects
const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
      console.log("Allowed frontend origins:", allowedOrigins);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
