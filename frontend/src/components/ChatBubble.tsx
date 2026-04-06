"use client";

interface ChatBubbleProps {
  content: string;
  sentAt: string;
  isOwn: boolean;
  showTimestamp?: boolean;
}

export default function ChatBubble({ content, sentAt, isOwn, showTimestamp = false }: ChatBubbleProps) {
  const time = new Date(sentAt).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
      <div className="max-w-[80%]">
        <div
          className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
            isOwn
              ? "bg-primary-400 text-white rounded-br-md"
              : "bg-white/10 text-white/90 rounded-bl-md"
          }`}
        >
          {content}
        </div>
        {showTimestamp && (
          <div className={`mt-1 text-[10px] text-white/25 ${isOwn ? "text-right" : "text-left"}`}>
            {time}
          </div>
        )}
      </div>
    </div>
  );
}
