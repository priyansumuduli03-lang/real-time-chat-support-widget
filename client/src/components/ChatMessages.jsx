import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";

function ChatMessages({
  messages = [],
  isTyping = false,
  loading = false,
  currentSender = "customer"
}) {
  const messagesEndRef = useRef(null);

  // Automatically scroll to the latest message
  useEffect(() => {
    if (!loading) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end"
      });
    }
  }, [messages, isTyping, loading]);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-4 bg-slate-50 space-y-4">

      {/* Welcome message */}
      <div className="flex justify-start">
        <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-none p-3 max-w-[85%] shadow-sm">
          <p className="text-sm text-slate-700">
            Hello! 👋 Welcome to our support.
            How can we help you today?
          </p>
        </div>
      </div>

      {/* Loading previous messages */}
      {loading && (
        <p className="text-center text-xs text-slate-400">
          Loading previous messages...
        </p>
      )}

      {/* Previous and real-time messages */}
      {!loading && messages.map((msg, index) => {
        const isSender = msg.sender === currentSender;

        return (
          <MessageBubble
            key={msg._id || `${msg.sender}-${index}`}
            message={msg}
            isSender={isSender}
          />
        );
      })}

      {/* Typing indicator */}
      {isTyping && <TypingIndicator />}

      {/* Auto-scroll target */}
      <div ref={messagesEndRef} />

    </div>
  );
}

export default ChatMessages;
