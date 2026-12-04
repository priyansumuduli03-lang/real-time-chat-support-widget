import { Send } from "lucide-react";

function MessageInput({
  message,
  onMessageChange,
  onSendMessage,
  isConnected
}) {
  return (
    <div className="p-4 bg-white border-t border-slate-100">

      <div className="flex items-center gap-2">

        <input
          type="text"
          value={message}
          onChange={onMessageChange}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              onSendMessage();
            }
          }}
          placeholder="Type your message..."
          className="flex-1 min-w-0 bg-slate-100 rounded-full px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 transition"
        />

        <button
          onClick={onSendMessage}
          disabled={!message.trim() || !isConnected}
          className="w-11 h-11 flex items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
          title="Send message"
        >
          <Send size={18} />
        </button>

      </div>

      <p className="text-center text-[10px] text-slate-400 mt-3">
        Powered by Real-Time Chat Support
      </p>

    </div>
  );
}

export default MessageInput;
