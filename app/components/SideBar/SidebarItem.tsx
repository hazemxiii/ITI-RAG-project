import { Clock3 } from "lucide-react";
import { Chat } from "./types";

interface SidebarItemProps {
  chat: Chat;
}

export default function SidebarItem({ chat }: SidebarItemProps) {
  const Icon = Clock3;

  return (
    <button
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ${
        chat.active
          ? "bg-muted font-medium"
          : "hover:bg-muted/60 text-muted-foreground"
      }`}
    >
      <Icon size={18} />
      <span className="truncate text-right">{chat.title}</span>
    </button>
  );
}
