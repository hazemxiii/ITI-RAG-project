import { Clock3, Trash2 } from "lucide-react";
import { Chat } from "./types";

interface SidebarItemProps {
  chat: Chat;
  onClick?: () => void;
  onDelete?: (chatId: string) => void;
}

export default function SidebarItem({ chat, onClick, onDelete }: SidebarItemProps) {
  const Icon = Clock3;

  function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    if (onDelete && chat._id) {
      onDelete(chat._id);
    }
  }

  return (
    <div
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-200 ${
        chat.active
          ? "bg-gradient-to-r from-primary/20 to-secondary/20 border border-primary/30 shadow-lg shadow-primary/10"
          : "hover:bg-card/50 text-muted-foreground hover:text-white border border-transparent"
      }`}
    >
      <button
        onClick={onClick}
        className="flex flex-1 items-center gap-3 text-left"
      >
        <Icon size={18} className={chat.active ? "text-primary" : ""} />
        <span className="truncate text-right font-medium">{chat.title}</span>
      </button>
      <button
        onClick={handleDelete}
        className="rounded-full p-1.5 text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
        title="Delete chat"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}
