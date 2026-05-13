import { Bot } from 'lucide-react';

interface FloatingAIBtnProps {
  onClick: () => void;
  isVisible?: boolean;
}

export default function FloatingAIBtn({ onClick, isVisible = true }: FloatingAIBtnProps) {
  if (!isVisible) {
    return null;
  }

  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-primary rounded-full flex items-center justify-center text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:scale-105 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] transition-all z-50"
      aria-label="Ask AI Assistant"
    >
      <Bot className="w-6 h-6" />
    </button>
  );
}