import { BookOpen, HelpCircle, Plus, Shield } from "lucide-react";
import SidebarItem from "./SidebarItem";
import { getChats } from "./api";

export default async function Sidebar() {
  const chats = await getChats();

  return (
    <aside className="flex h-screen w-72 flex-col border-r bg-background p-4">
      {/* Logo */}
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <BookOpen size={20} />
        </div>

        <div>
          <h1 className="font-bold">Lisan AI</h1>
          <p className="text-xs text-muted-foreground">
            Arabic Philology Suite
          </p>
        </div>
      </div>

      {/* New Chat */}
      <button className="mb-6 flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-primary-foreground transition hover:opacity-90">
        <Plus size={18} />
        <span>محادثة جديدة</span>
      </button>

      {/* Chats */}
      <div className="flex-1 overflow-y-auto">
        <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          سجل المحادثات
        </p>

        <div className="space-y-1">
          {chats.map((chat) => (
            <SidebarItem key={chat.id} chat={chat} />
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 border-t pt-4">
        <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 hover:bg-muted">
          <HelpCircle size={18} />
          <span>المساعدة</span>
        </button>

        <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 hover:bg-muted">
          <Shield size={18} />
          <span>الخصوصية</span>
        </button>

        <div className="mt-4 rounded-xl bg-primary p-4 text-primary-foreground">
          <p className="text-xs opacity-70">PRO PLAN</p>
          <h3 className="mt-1 font-semibold">Upgrade to Pro</h3>

          <button className="mt-3 rounded-md bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20">
            Learn More
          </button>
        </div>
      </div>
    </aside>
  );
}
