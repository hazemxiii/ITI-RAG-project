"use client";

import { Paperclip, Send } from "lucide-react";
import { useRef, useState, useTransition } from "react";

interface ChatInputProps {
  onSend: (text: string, files: File[]) => Promise<void>;
}

export default function ChatInput({ onSend }: ChatInputProps) {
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
    <div className="border-t bg-background p-4">
      <div className="mx-auto max-w-5xl rounded-2xl border">
        <textarea
          value={text}
          disabled={isPending}
          onChange={(e) => setText(e.target.value)}
          placeholder="اكتب رسالتك..."
          className="min-h-[120px] w-full resize-none rounded-t-2xl bg-transparent p-4 outline-none"
        />

        {files.length > 0 && (
          <div className="flex flex-wrap gap-2 px-4 pb-2">
            {files.map((file) => (
              <span
                key={file.name}
                className="rounded bg-muted px-2 py-1 text-xs"
              >
                {file.name}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between border-t p-3">
          <div>
            <input
              ref={inputRef}
              hidden
              type="file"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
            />

            <button
              onClick={() => inputRef.current?.click()}
              className="rounded p-2 hover:bg-muted"
            >
              <Paperclip size={18} />
            </button>
          </div>

          <button
            disabled={isPending}
            onClick={handleSubmit}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
          >
            <Send size={16} />

            {isPending ? "Sending..." : "إرسال"}
          </button>
        </div>
      </div>
    </div>
  );
}
