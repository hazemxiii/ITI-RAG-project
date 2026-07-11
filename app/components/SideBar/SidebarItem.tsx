import { Clock3, Trash2, Download } from "lucide-react";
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

  async function handleExport(e: React.MouseEvent) {
    e.stopPropagation();
    if (chat._id) {
      try {
        const response = await fetch(`/api/chats/export?id=${chat._id}`);
        const data = await response.json();
        
        if (data.chat) {
          const blob = new Blob([JSON.stringify(data.chat, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `chat-${chat._id}.json`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }
      } catch (error) {
        console.error('Error exporting chat:', error);
      }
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
      <div className="flex items-center gap-1">
        <button
          onClick={handleExport}
          className="rounded-full p-1.5 text-muted-foreground hover:text-blue-400 hover:bg-blue-500/10 transition-all duration-200"
          title="Export chat"
        >
          <Download size={14} />
        </button>
        <button
          onClick={handleDelete}
          className="rounded-full p-1.5 text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
          title="Delete chat"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
