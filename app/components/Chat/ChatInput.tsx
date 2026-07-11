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
    <div className="border-t bg-background p-4 animate-in fade-in slide-in-from-bottom-3 duration-200">
      <div className="mx-auto max-w-5xl rounded-2xl border shadow-sm transition-all focus-within:shadow-md">
        <textarea
          value={text}
          disabled={isPending}
          onChange={(e) => setText(e.target.value)}
          placeholder="اكتب رسالتك أو اسأل عن ملفاتك المرفوعة..."
          className="min-h-[120px] w-full resize-none rounded-t-2xl bg-transparent p-4 outline-none text-foreground placeholder:text-muted-foreground"
        />

        {files.length > 0 && (
          <div className="flex flex-wrap gap-2 px-4 pb-3 bg-muted/20 border-b border-border/20 animate-in fade-in duration-200">
            {files.map((file, idx) => (
              <span
                key={idx}
                className="flex items-center gap-1.5 rounded-lg border border-border/80 bg-background px-2.5 py-1.2 text-xs font-medium text-foreground shadow-sm transition-all hover:bg-muted"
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
                  className="rounded-full p-0.5 hover:bg-muted-foreground/20 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between border-t p-3 bg-card/30">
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
              className="rounded p-2 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              title="إرفاق ملفات PDF أو TEXT للبحث"
            >
              <Paperclip size={18} />
            </button>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsCorrectionMode(!isCorrectionMode)}
              className={`rounded p-2 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors  ${
                isCorrectionMode && "bg-primary text-primary-foreground"
              }`}
            >
              Correction
            </button>
            <button
              disabled={isPending}
              onClick={handleSubmit}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50 hover:opacity-95 shadow-sm transition-all cursor-pointer"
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
