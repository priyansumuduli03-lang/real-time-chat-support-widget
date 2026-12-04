import { useEffect, useRef, useState } from "react";
import {
  customerSocket,
  dashboardSocket
} from "../socket/socket";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const mergeMessages = (existing, incoming) => {
  const messageMap = new Map();

  [...existing, ...incoming].forEach((msg) => {
    const key =
      msg._id ||
      `${msg.roomId}-${msg.sender}-${msg.createdAt || msg.time}-${msg.text}`;

    messageMap.set(key, msg);
  });

  return Array.from(messageMap.values()).sort(
    (a, b) =>
      new Date(a.createdAt || 0) - new Date(b.createdAt || 0)
  );
};

function useChat(roomId, role = "customer") {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState(0);
  const [isJoined, setIsJoined] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const typingTimeoutRef = useRef(null);

  const isDashboard = role === "dashboard";

  const activeSocket = isDashboard
    ? dashboardSocket
    : customerSocket;

  const currentSender = isDashboard ? "agent" : "customer";

  useEffect(() => {
    let isMounted = true;

    if (!roomId) {
      setMessages([]);
      setLoading(false);
      setIsJoined(false);
      return;
    }

    setLoading(true);
    setError("");
    setMessages([]);
    setIsJoined(false);
    setIsTyping(false);
    setOnlineUsers(0);

    const handleConnect = () => {
      if (!isMounted) return;

      setIsJoined(false);

      console.log(`${currentSender} joining room:`, roomId);

      activeSocket.emit("joinRoom", roomId);
    };

    const handleRoomJoined = (data) => {
      if (data?.roomId === roomId && isMounted) {
        setIsJoined(true);
        console.log("Successfully joined:", roomId);
      }
    };

    const handleReceiveMessage = (data) => {
      if (!data || data.roomId !== roomId) return;

      if (isMounted) {
        setMessages((previous) =>
          mergeMessages(previous, [data])
        );
      }
    };

    const handleUserTyping = () => {
      if (isMounted) setIsTyping(true);
    };

    const handleUserStoppedTyping = () => {
      if (isMounted) setIsTyping(false);
    };

    const handleRoomUsers = (count) => {
      if (isMounted) setOnlineUsers(count);
    };

    const handleDisconnect = () => {
      if (!isMounted) return;

      setIsJoined(false);
      setIsTyping(false);
      setOnlineUsers(0);
    };

    const handleConnectError = (err) => {
      if (!isMounted) return;

      setIsJoined(false);
      setError(
        err.message || "Unable to connect to chat server"
      );

      console.error("Socket connection error:", err.message);
    };

    const handleMessageError = (data) => {
      if (isMounted) {
        setError(data?.message || "Unable to send message");
      }
    };

    // Register listeners before connecting
    activeSocket.on("connect", handleConnect);
    activeSocket.on("roomJoined", handleRoomJoined);
    activeSocket.on("receiveMessage", handleReceiveMessage);
    activeSocket.on("userTyping", handleUserTyping);
    activeSocket.on(
      "userStoppedTyping",
      handleUserStoppedTyping
    );
    activeSocket.on("roomUsers", handleRoomUsers);
    activeSocket.on("disconnect", handleDisconnect);
    activeSocket.on("connect_error", handleConnectError);
    activeSocket.on("messageError", handleMessageError);

    // Join immediately if already connected;
    // otherwise connect and handleConnect will join.
    if (activeSocket.connected) {
      handleConnect();
    } else {
      activeSocket.connect();
    }

    // Fetch previous messages
    const fetchMessages = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/messages?roomId=${encodeURIComponent(roomId)}`,
          {
            cache: "no-store"
          }
        );

        if (!response.ok) {
          throw new Error("Unable to load chat history");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error(
            result.message || "Unable to load chat history"
          );
        }

        if (isMounted) {
          setMessages((previous) =>
            mergeMessages(previous, result.messages || [])
          );
        }
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchMessages();

    return () => {
      isMounted = false;

      clearTimeout(typingTimeoutRef.current);

      if (activeSocket.connected) {
        activeSocket.emit("stopTyping", roomId);
        activeSocket.emit("leaveRoom", roomId);
      }

      activeSocket.off("connect", handleConnect);
      activeSocket.off("roomJoined", handleRoomJoined);
      activeSocket.off("receiveMessage", handleReceiveMessage);
      activeSocket.off("userTyping", handleUserTyping);
      activeSocket.off(
        "userStoppedTyping",
        handleUserStoppedTyping
      );
      activeSocket.off("roomUsers", handleRoomUsers);
      activeSocket.off("disconnect", handleDisconnect);
      activeSocket.off("connect_error", handleConnectError);
      activeSocket.off("messageError", handleMessageError);
    };
  }, [roomId, activeSocket, currentSender]);

  // Handle typing
  const handleMessageChange = (e) => {
    const value = e.target.value;

    setMessage(value);

    if (!isJoined) return;

    if (value.trim()) {
      activeSocket.emit("typing", roomId);

      clearTimeout(typingTimeoutRef.current);

      typingTimeoutRef.current = setTimeout(() => {
        activeSocket.emit("stopTyping", roomId);
      }, 1000);
    } else {
      clearTimeout(typingTimeoutRef.current);
      activeSocket.emit("stopTyping", roomId);
    }
  };

  // Send message
  const sendMessage = () => {
    if (!message.trim() || !isJoined) return;

    setError("");

    activeSocket.emit("sendMessage", {
      text: message.trim(),
      roomId,
      time: new Date().toLocaleTimeString()
    });

    setMessage("");

    clearTimeout(typingTimeoutRef.current);
    activeSocket.emit("stopTyping", roomId);
  };

  return {
    message,
    messages,
    isTyping,
    onlineUsers,
    isJoined,
    loading,
    error,
    currentSender,
    handleMessageChange,
    sendMessage
  };
}

export default useChat;
