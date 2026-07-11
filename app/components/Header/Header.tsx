"use client";

import { Settings, LogOut, User, GitCompare } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../../contexts/AuthContext";

interface Model {
  id: string;
  name: string;
}

interface HeaderProps {
  models: Model[];
  selectedModel: string;
  onModelChange: (modelId: string) => void;
  language: string;
  onLanguageChange: (language: string) => void;
  isTemp: boolean;
  onTempChange: (isTemp: boolean) => void;
  isComparisonMode: boolean;
  onComparisonModeChange: (isComparisonMode: boolean) => void;
}

export default function Header({
  models,
  selectedModel,
  onModelChange,
  language,
  onLanguageChange,
  isTemp,
  onTempChange,
  isComparisonMode,
  onComparisonModeChange,
}: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, logout } = useAuth();

  // const isTemp = searchParams.get("temp") === "true";

  function toggleIncognito() {
    onTempChange(!isTemp);
  }

  function toggleComparisonMode() {
    onComparisonModeChange(!isComparisonMode);
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-surface/80 backdrop-blur-xl px-8">
      <div className="flex items-center gap-4">
        <select
          value={selectedModel}
          onChange={(e) => onModelChange(e.target.value)}
          className="rounded-lg border border-border bg-card px-4 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
        >
          {models.map((model) => (
            <option key={model.id} value={model.id}>
              {model.name}
            </option>
          ))}
        </select>

        <select
          value={language}
          onChange={(e) => onLanguageChange(e.target.value)}
          className="rounded-lg border border-border bg-card px-4 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
        >
          <option value="ar">العربية</option>
          <option value="en">English</option>
          <option value="fr">Français</option>
        </select>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">الوضع الخفي</span>

          <button
            onClick={toggleIncognito}
            className={`relative h-6 w-11 rounded-full transition-colors ${
              isTemp ? "bg-gradient-to-r from-primary to-secondary" : "bg-card border border-border"
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-lg transition-transform ${
                isTemp ? "-translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">مقارنة النماذج</span>

          <button
            onClick={toggleComparisonMode}
            className={`relative h-6 w-11 rounded-full transition-colors ${
              isComparisonMode ? "bg-gradient-to-r from-purple-500 to-pink-500" : "bg-card border border-border"
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-lg transition-transform ${
                isComparisonMode ? "-translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        {user ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-white">
              <User size={16} />
              <span>{user.username}</span>
            </div>
            <button
              onClick={logout}
              className="rounded-md p-2 text-muted-foreground hover:bg-card hover:text-red-400 transition-colors"
              title="تسجيل الخروج"
            >
              <LogOut size={20} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="text-sm text-muted-foreground hover:text-white transition-colors"
            >
              تسجيل الدخول
            </Link>
            <Link
              href="/register"
              className="text-sm text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg transition-colors"
            >
              إنشاء حساب
            </Link>
          </div>
        )}

        <Link href="/settings" className="rounded-md p-2 text-muted-foreground hover:bg-card hover:text-white transition-colors">
          <Settings size={20} />
        </Link>
      </div>
    </header>
  );
}
