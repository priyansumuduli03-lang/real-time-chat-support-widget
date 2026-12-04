import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  MessageCircle,
  RefreshCw,
  Headset,
  Filter,
  LogOut,
} from "lucide-react";

import { dashboardSocket } from "../socket/socket";
import useSocket from "../hooks/useSocket";
import useChat from "../hooks/useChat";
import ChatMessages from "./ChatMessages";
import MessageInput from "./MessageInput";
import { useAuth } from "../context/AuthContext";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");
const STORAGE_KEY = "support_dashboard_selected_room";

const statusStyles = {
  open: "bg-green-100 text-green-700",
  pending: "bg-amber-100 text-amber-700",
  closed: "bg-slate-100 text-slate-600",
};

// Active agent chat panel
function ActiveAgentChat({ roomId }) {
  const {
    message,
    messages,
    isTyping,
    isJoined,
    loading,
    error,
    handleMessageChange,
    sendMessage,
  } = useChat(roomId, "dashboard");

  const { isConnected } = useSocket();

  return (
    <div className="flex flex-col flex-1 min-w-0 min-h-0 h-full bg-white overflow-hidden">
      {/* Chat Header */}
      <div className="shrink-0 border-b px-5 py-4 flex items-center justify-between">
        <div className="min-w-0">
          <h2 className="font-semibold text-slate-800">
            Customer Conversation
          </h2>

          <p className="text-xs text-slate-500 mt-1 truncate">Room: {roomId}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`w-2 h-2 rounded-full ${
              isConnected && isJoined ? "bg-green-500" : "bg-red-500"
            }`}
          />

          <span className="text-xs text-slate-500">
            {isConnected && isJoined ? "Connected" : "Connecting"}
          </span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        <ChatMessages
          messages={messages}
          isTyping={isTyping}
          loading={loading}
          currentSender="agent"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="shrink-0 px-4 py-2 text-sm text-red-500 border-t border-red-100">
          {error}
        </div>
      )}

      {/* Message Input */}
      <div className="shrink-0">
        <MessageInput
          message={message}
          onMessageChange={handleMessageChange}
          onSendMessage={sendMessage}
          isConnected={isConnected && isJoined}
        />
      </div>
    </div>
  );
}

function AgentDashboard() {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const [conversations, setConversations] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingRoom, setUpdatingRoom] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const { isConnected } = useSocket();

  // Logout
  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      setError("");

      await logout();
      dashboardSocket.disconnect();

      // Remove selected conversation from browser storage
      localStorage.removeItem(STORAGE_KEY);

      // Redirect to login page
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Logout error:", err);
      setError(err.message || "Unable to logout");
    } finally {
      setLoggingOut(false);
    }
  };

  // Fetch conversations
  const fetchConversations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/messages/conversations`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load conversations");
      }

      setConversations(result.conversations || []);
    } catch (err) {
      console.error("Fetch conversations error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial conversation loading
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Restore selected conversation
  useEffect(() => {
    if (loading) return;

    if (conversations.length === 0) {
      setSelectedRoom(null);
      return;
    }

    const selectedExists = conversations.some(
      (conversation) => conversation.roomId === selectedRoom,
    );

    if (selectedExists) return;

    let savedRoom = null;

    try {
      savedRoom = localStorage.getItem(STORAGE_KEY);
    } catch {
      savedRoom = null;
    }

    const savedRoomExists = conversations.some(
      (conversation) => conversation.roomId === savedRoom,
    );

    if (savedRoomExists) {
      setSelectedRoom(savedRoom);
    } else {
      setSelectedRoom(conversations[0].roomId);
    }
  }, [conversations, selectedRoom, loading]);

  // Save selected conversation
  useEffect(() => {
    if (!selectedRoom) return;

    try {
      localStorage.setItem(STORAGE_KEY, selectedRoom);
    } catch {
      console.error("Unable to save selected conversation");
    }
  }, [selectedRoom]);

  // Real-time conversation updates
  useEffect(() => {
    const handleConversationUpdated = () => {
      fetchConversations();
    };

    const handleReceiveMessage = () => {
      fetchConversations();
    };

    dashboardSocket.on("conversationUpdated", handleConversationUpdated);

    dashboardSocket.on("receiveMessage", handleReceiveMessage);

    return () => {
      dashboardSocket.off("conversationUpdated", handleConversationUpdated);

      dashboardSocket.off("receiveMessage", handleReceiveMessage);
    };
  }, [fetchConversations]);

  // Update conversation status
  const updateStatus = async (roomId, status) => {
    try {
      setUpdatingRoom(roomId);
      setError("");

      const response = await fetch(
        `${API_URL}/api/messages/conversations/${encodeURIComponent(roomId)}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update status");
      }

      await fetchConversations();
    } catch (err) {
      console.error("Status update error:", err);
      setError(err.message);
    } finally {
      setUpdatingRoom(null);
    }
  };

  // Filter conversations
  const filteredConversations =
    filter === "all"
      ? conversations
      : conversations.filter((conversation) => conversation.status === filter);

  return (
    <div className="h-dvh min-h-0 bg-slate-100 flex flex-col overflow-hidden">
      {/* Dashboard Header */}
      <header className="shrink-0 bg-slate-900 text-white px-4 md:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 rounded-xl p-2">
            <Headset size={22} />
          </div>

          <div>
            <h1 className="font-bold text-lg">Support Dashboard</h1>

            <p className="text-xs text-slate-400">
              {user?.name || "Customer Support"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Socket Connection */}
          <div className="hidden sm:flex items-center gap-2 text-sm">
            <span
              className={`w-2 h-2 rounded-full ${
                isConnected ? "bg-green-500" : "bg-red-500"
              }`}
            />

            <span>{isConnected ? "Connected" : "Disconnected"}</span>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white text-sm font-medium transition-colors"
          >
            <LogOut size={17} />

            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </header>

      {/* Main Dashboard */}
      <main className="flex-1 min-h-0 overflow-hidden p-3 md:p-6">
        <div className="max-w-7xl mx-auto h-full min-h-0 bg-white rounded-2xl shadow-sm border overflow-hidden flex">
          {/* Sidebar */}
          <aside className="w-full md:w-80 shrink-0 min-h-0 border-r flex flex-col">
            {/* Sidebar Header */}
            <div className="shrink-0 p-4 border-b flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-slate-800">Conversations</h2>

                <p className="text-xs text-slate-500 mt-1">
                  {conversations.length} total
                </p>
              </div>

              <button
                onClick={fetchConversations}
                disabled={loading}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition disabled:opacity-50"
                title="Refresh conversations"
              >
                <RefreshCw
                  size={18}
                  className={loading ? "animate-spin" : ""}
                />
              </button>
            </div>

            {/* Filters */}
            <div className="shrink-0 p-3 border-b">
              <div className="flex items-center gap-2 mb-2">
                <Filter size={15} className="text-slate-400" />

                <span className="text-xs font-medium text-slate-500">
                  Filter by status
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1">
                {["all", "open", "pending", "closed"].map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilter(status)}
                    className={`px-2 py-2 text-xs rounded-lg capitalize transition ${
                      filter === status
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Conversation List */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
              {loading && (
                <p className="p-4 text-sm text-slate-500">
                  Loading conversations...
                </p>
              )}

              {error && (
                <div className="p-4">
                  <p className="text-sm text-red-500">{error}</p>

                  {error.toLowerCase().includes("authentication") && (
                    <p className="text-xs text-slate-500 mt-2">
                      Your login session may have expired. Please log in again.
                    </p>
                  )}
                </div>
              )}

              {!loading && !error && filteredConversations.length === 0 && (
                <div className="p-6 text-center">
                  <MessageCircle size={35} className="mx-auto text-slate-300" />

                  <p className="mt-3 text-sm text-slate-500">
                    No conversations found
                  </p>
                </div>
              )}

              {!loading &&
                filteredConversations.map((conversation) => (
                  <div
                    key={conversation.roomId}
                    className={`border-b transition ${
                      selectedRoom === conversation.roomId
                        ? "bg-blue-50 border-l-4 border-l-blue-600"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    {/* Select Conversation */}
                    <button
                      onClick={() => setSelectedRoom(conversation.roomId)}
                      className="w-full text-left p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-slate-800 truncate">
                            {conversation.roomId}
                          </h3>

                          <p className="text-sm text-slate-500 mt-1 truncate">
                            {conversation.lastMessage}
                          </p>
                        </div>

                        <span className="shrink-0 text-xs text-slate-400">
                          {conversation.messageCount}
                        </span>
                      </div>

                      <div className="mt-2">
                        <span
                          className={`inline-block text-xs px-2 py-1 rounded-full capitalize ${
                            statusStyles[conversation.status] ||
                            "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {conversation.status}
                        </span>
                      </div>
                    </button>

                    {/* Status Update */}
                    <div className="px-4 pb-3">
                      <select
                        value={conversation.status}
                        disabled={updatingRoom === conversation.roomId}
                        onChange={(e) =>
                          updateStatus(conversation.roomId, e.target.value)
                        }
                        className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="open">Open</option>
                        <option value="pending">Pending</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                  </div>
                ))}
            </div>
          </aside>

          {/* Active Chat */}
          <section className="flex-1 min-w-0 min-h-0 hidden md:flex flex-col overflow-hidden">
            {selectedRoom ? (
              <ActiveAgentChat key={selectedRoom} roomId={selectedRoom} />
            ) : (
              <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center p-8">
                <div className="bg-blue-50 p-5 rounded-full">
                  <MessageCircle size={40} className="text-blue-600" />
                </div>

                <h2 className="mt-5 text-lg font-semibold text-slate-800">
                  Select a conversation
                </h2>

                <p className="mt-2 text-sm text-slate-500 max-w-sm">
                  Choose a conversation from the sidebar to view messages and
                  reply.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default AgentDashboard;
