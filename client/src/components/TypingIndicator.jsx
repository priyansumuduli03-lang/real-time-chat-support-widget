function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-none px-4 py-3">

        <div className="flex items-center gap-1">
          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>

          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:150ms]"></span>

          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:300ms]"></span>
        </div>

        <p className="text-[10px] text-slate-400 mt-1">
          Other user is typing...
        </p>

      </div>
    </div>
  );
}

export default TypingIndicator;
