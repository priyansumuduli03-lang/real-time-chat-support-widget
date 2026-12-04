function MessageBubble({ message, isSender }) {
  return (
    <div
      className={`flex ${
        isSender ? "justify-end" : "justify-start"
      }`}
    >
      <div
        className={`max-w-[80%] px-4 py-3 shadow-sm rounded-2xl ${
          isSender
            ? "bg-blue-600 text-white rounded-br-none"
            : "bg-white border border-slate-200 text-slate-700 rounded-bl-none"
        }`}
      >
        <p className="text-sm break-words whitespace-pre-wrap">
          {message.text}
        </p>

        <span
          className={`block text-[10px] mt-2 text-right ${
            isSender ? "text-blue-100" : "text-slate-400"
          }`}
        >
          {message.time}
        </span>
      </div>
    </div>
  );
}

export default MessageBubble;
