"use client";

import { Settings } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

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
}

export default function Header({
  models,
  selectedModel,
  onModelChange,
  language,
  onLanguageChange,
}: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isTemp = searchParams.get("temp") === "true";

  function toggleIncognito() {
    const params = new URLSearchParams(searchParams);

    params.set("temp", String(!isTemp));

    router.replace(`${pathname}?${params.toString()}`);
  }

  return (
    <header className="flex h-16 items-center justify-between border-b bg-background px-8">
      <div>
        <select
          value={selectedModel}
          onChange={(e) => onModelChange(e.target.value)}
          className="rounded-lg border bg-background px-4 py-2 text-sm outline-none focus:ring-2"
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
          className="rounded-lg border bg-background px-4 py-2 text-sm outline-none focus:ring-2"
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
              isTemp ? "bg-primary" : "bg-gray-300"
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                isTemp ? "-translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        <Link href="/settings" className="rounded-md p-2 hover:bg-muted">
          <Settings size={20} />
        </Link>
      </div>
    </header>
  );
}
