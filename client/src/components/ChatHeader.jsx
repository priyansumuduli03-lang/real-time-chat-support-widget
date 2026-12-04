import { Headset, Minus, X, Circle } from "lucide-react";

function ChatHeader({
  onlineUsers,
  isConnected,
  onMinimize,
  onClose
}) {
  return (
    <div className="bg-blue-600 text-white p-5">
      <div className="flex items-center justify-between">

        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center">
            <Headset size={23} />
          </div>

          <div>
            <h2 className="font-semibold text-lg">
              Customer Support
            </h2>

            <div className="flex items-center gap-2 text-xs text-blue-100">
              <Circle
                size={8}
                fill={isConnected ? "#4ade80" : "#f87171"}
                color={isConnected ? "#4ade80" : "#f87171"}
              />

              {isConnected ? "Connected" : "Reconnecting..."}
            </div>

            <p className="text-xs text-blue-100 mt-1">
              {onlineUsers} {onlineUsers === 1 ? "user" : "users"} online
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onMinimize}
            className="p-2 hover:bg-white/20 rounded-full transition"
            title="Minimize chat"
          >
            <Minus size={20} />
          </button>

          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-full transition"
            title="Close chat"
          >
            <X size={20} />
          </button>
        </div>

      </div>
    </div>
  );
}

export default ChatHeader;
