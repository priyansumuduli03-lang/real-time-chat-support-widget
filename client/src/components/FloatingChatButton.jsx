import { MessageCircle } from "lucide-react";

function FloatingChatButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-16 h-16 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-xl flex items-center justify-center transition-all duration-300 hover:scale-110"
      title="Open customer support chat"
    >
      <MessageCircle size={30} />
    </button>
  );
}

export default FloatingChatButton;
