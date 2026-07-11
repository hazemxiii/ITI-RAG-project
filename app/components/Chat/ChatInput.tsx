"use client";

import { Paperclip, Send, X } from "lucide-react";
import { useRef, useState, useTransition } from "react";

interface ChatInputProps {
  onSend: (text: string, files: File[]) => Promise<void>;
  isCorrectionMode: boolean;
  setIsCorrectionMode: (isCorrectionMode: boolean) => void;
}

export default function ChatInput({
  onSend,
  isCorrectionMode,
  setIsCorrectionMode,
}: ChatInputProps) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);

  const [isPending, startTransition] = useTransition();

  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit() {
    if (!text.trim() && files.length === 0) return;

    const currentText = text;
    const currentFiles = files;

    setText("");
    setFiles([]);

    startTransition(async () => {
      await onSend(currentText, currentFiles);
    });
  }

  return (
    <div className="border-t border-border bg-surface/80 backdrop-blur-xl p-4 animate-in fade-in slide-in-from-bottom-3 duration-200">
      <div className="mx-auto max-w-5xl rounded-2xl border border-border bg-card/50 shadow-xl transition-all focus-within:shadow-2xl focus-within:border-primary/50">
        <textarea
          value={text}
          disabled={isPending}
          onChange={(e) => setText(e.target.value)}
          placeholder="اكتب رسالتك أو اسأل عن ملفاتك المرفوعة..."
          className="min-h-[120px] w-full resize-none rounded-t-2xl bg-transparent p-4 outline-none text-white placeholder:text-muted-foreground"
        />

        {files.length > 0 && (
          <div className="flex flex-wrap gap-2 px-4 pb-3 bg-surface/50 border-b border-border animate-in fade-in duration-200">
            {files.map((file, idx) => (
              <span
                key={idx}
                className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.2 text-xs font-medium text-white shadow-sm transition-all hover:bg-card/80 hover:border-primary/30"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span className="truncate max-w-[150px]">{file.name}</span>
                <span className="text-[10px] text-muted-foreground">
                  ({(file.size / 1024).toFixed(1)} KB)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFiles((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="rounded-full p-0.5 hover:bg-red-500/10 text-muted-foreground hover:text-red-400 transition-colors"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-border p-3 bg-surface/50">
          <div>
            <input
              ref={inputRef}
              hidden
              type="file"
              multiple
              accept=".pdf,.txt"
              onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
            />

            <button
              onClick={() => inputRef.current?.click()}
              className="rounded-lg p-2 hover:bg-card text-muted-foreground hover:text-white transition-colors"
              title="إرفاق ملفات PDF أو TEXT للبحث"
            >
              <Paperclip size={18} />
            </button>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsCorrectionMode(!isCorrectionMode)}
              className={`rounded-lg p-2 hover:bg-card text-muted-foreground hover:text-white transition-colors ${
                isCorrectionMode && "bg-gradient-to-r from-primary to-secondary text-white shadow-lg shadow-primary/20"
              }`}
            >
              Correction
            </button>
            <button
              disabled={isPending}
              onClick={handleSubmit}
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-primary to-secondary px-4 py-2 text-white disabled:opacity-50 hover:shadow-lg hover:shadow-primary/25 transition-all cursor-pointer font-medium"
            >
              <Send size={16} />

              {isPending ? "Sending..." : "إرسال"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
