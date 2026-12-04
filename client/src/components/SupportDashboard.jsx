
import { useCallback, useEffect, useState } from "react";
import socket from "../socket/socket";

const API_URL = "http://localhost:5000";

const FILTERS = ["All", "Open", "Pending", "Closed"];

function SupportDashboard() {
  const [conversations, setConversations] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch conversations from the backend
  const fetchConversations = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(
        `${API_URL}/api/messages/conversations`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch conversations");
      }

      const data = await response.json();

      setConversations(data.conversations || []);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load conversations when dashboard mounts
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Listen for real-time conversation updates
  useEffect(() => {
    const handleConversationUpdated = (updatedConversation) => {
      setConversations((previous) => {
        const exists = previous.some(
          (conversation) =>
            conversation.roomId === updatedConversation.roomId
        );

        if (exists) {
          return previous.map((conversation) =>
            conversation.roomId === updatedConversation.roomId
              ? updatedConversation
              : conversation
          );
        }

        return [updatedConversation, ...previous];
      });
    };

    socket.on("conversationUpdated", handleConversationUpdated);

    return () => {
      socket.off("conversationUpdated", handleConversationUpdated);
    };
  }, []);

  // Update conversation status
  const handleStatusChange = async (roomId, status) => {
    try {
      setError("");

      const response = await fetch(
        `${API_URL}/api/messages/conversations/${encodeURIComponent(
          roomId
        )}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update conversation status");
      }

      const data = await response.json();

      const updatedConversation =
        data.conversation || data;

      setConversations((previous) =>
        previous.map((conversation) =>
          conversation.roomId === roomId
            ? {
                ...conversation,
                ...updatedConversation,
                status,
              }
            : conversation
        )
      );
    } catch (err) {
      setError(err.message || "Unable to update status");
    }
  };

  // Filter conversations
  const filteredConversations = conversations.filter(
    (conversation) =>
      filter === "All" ||
      conversation.status?.toLowerCase() === filter.toLowerCase()
  );

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "open":
        return "bg-green-100 text-green-700";

      case "pending":
        return "bg-yellow-100 text-yellow-700";

      case "closed":
        return "bg-slate-200 text-slate-700";

      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-lg">

        {/* Dashboard header */}
        <div className="flex items-center justify-between border-b border-slate-300 p-5">
          <div>
            <h1 className="text-xl font-semibold text-slate-800">
              Conversations
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              {conversations.length} total
            </p>
          </div>

          <button
            onClick={fetchConversations}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-blue-600"
            title="Refresh conversations"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 7v5h-5" />
              <path d="M4 17v-5h5" />
              <path d="M5.5 9A7.5 7.5 0 0 1 19 5.5L20 7" />
              <path d="M4 17l1.5 1.5A7.5 7.5 0 0 0 18.5 15" />
            </svg>
          </button>
        </div>

        {/* Filter section */}
        <div className="border-b border-slate-300 p-4">
          <p className="mb-3 flex items-center gap-2 text-sm text-slate-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M4 4h16l-6 7v7l-4 2v-9z" />
            </svg>

            Filter by status
          </p>

          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {FILTERS.map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`rounded-xl px-4 py-3 text-sm transition ${
                  filter === status
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="m-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="p-12 text-center text-slate-500">
            Loading conversations...
          </div>
        ) : filteredConversations.length === 0 ? (
          /* Empty state */
          <div className="flex min-h-[300px] flex-col items-center justify-center p-10 text-slate-400">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.5 8.5 0 0 1-4.5-1.3L3 20l1.3-4A8.5 8.5 0 1 1 21 11.5z" />
            </svg>

            <p className="mt-4 text-lg">
              No conversations found
            </p>
          </div>
        ) : (
          /* Conversation list */
          <div className="divide-y divide-slate-200">
            {filteredConversations.map((conversation) => (
              <div
                key={conversation.roomId}
                className="p-5 transition hover:bg-slate-50"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="break-all font-medium text-slate-800">
                      {conversation.roomId}
                    </h3>

                    <p className="mt-2 break-words text-sm text-slate-500">
                      {conversation.lastMessage || "No messages"}
                    </p>

                    <span
                      className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                        conversation.status
                      )}`}
                    >
                      {conversation.status || "Open"}
                    </span>
                  </div>

                  <span className="text-sm text-slate-400">
                    {conversation.messageCount || 0}
                  </span>
                </div>

                {/* Status control */}
                <div className="mt-4">
                  <select
                    value={conversation.status || "open"}
                    onChange={(e) =>
                      handleStatusChange(
                        conversation.roomId,
                        e.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="open">Open</option>
                    <option value="pending">Pending</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default SupportDashboard;
