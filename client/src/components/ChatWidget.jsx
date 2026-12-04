import { useState } from "react";

import ChatHeader from "./ChatHeader";
import ChatMessages from "./ChatMessages";
import MessageInput from "./MessageInput";
import FloatingChatButton from "./FloatingChatButton";

import useChat from "../hooks/useChat";
import useSocket from "../hooks/useSocket";
import { customerSocket } from "../socket/socket";

function createRoomId() {
  // Allow manual room selection for testing
  const params = new URLSearchParams(window.location.search);
  const requestedRoom = params.get("room");

  if (requestedRoom) {
    return requestedRoom;
  }

  // Reuse existing customer room
  let savedRoomId = localStorage.getItem("chatRoomId");

  if (!savedRoomId) {
    savedRoomId = `customer-${crypto.randomUUID()}`;
    localStorage.setItem("chatRoomId", savedRoomId);
  }

  return savedRoomId;
}

function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);

  // Create a stable room ID
  const [roomId] = useState(createRoomId);

  // Customer chat logic
  const {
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
  } = useChat(roomId);

  // Socket connection status
  const { isConnected } = useSocket(customerSocket);

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleMinimize = () => {
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">

      {/* Floating button */}
      {!isOpen && (
        <FloatingChatButton
          onClick={() => setIsOpen(true)}
        />
      )}

      {/* Chat window */}
      {isOpen && (
        <div className="w-[calc(100vw-2rem)] max-w-[380px] h-[540px] max-h-[calc(100dvh-110px)] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-slate-200">

          {/* Header */}
          <ChatHeader
            onlineUsers={onlineUsers}
            isConnected={isConnected && isJoined}
            onMinimize={handleMinimize}
            onClose={handleClose}
          />

          {/* Messages */}
          <ChatMessages
            messages={messages}
            isTyping={isTyping}
            loading={loading}
            currentSender={currentSender}
          />

          {/* Error */}
          {error && (
            <p className="text-xs text-red-500 px-4 py-2">
              {error}
            </p>
          )}

          {/* Message input */}
          <MessageInput
            message={message}
            onMessageChange={handleMessageChange}
            onSendMessage={sendMessage}
            isConnected={isConnected && isJoined}
          />

        </div>
      )}

    </div>
  );
}

export default ChatWidget;
