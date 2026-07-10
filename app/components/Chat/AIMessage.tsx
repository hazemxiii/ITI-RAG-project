import { Bot } from "lucide-react";

import WordCard from "./WordCard";
import { AIMessageData } from "./types";

interface Props {
  message: AIMessageData;
}

export default function AIMessage({ message }: Props) {
  return (
    <div className="flex gap-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Bot size={20} />
      </div>

      <div className="flex-1 rounded-2xl border bg-card p-6">
        {message.structured ? (
          <div className="grid gap-4 md:grid-cols-2">
            {Object.entries(message.structured).map(([word, data]) => (
              <WordCard key={word} word={word} data={data} />
            ))}
          </div>
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
            {message.text}
          </div>
        )}

        {message.createdAt && (
          <p className="mt-6 text-xs text-muted-foreground">
            {message.createdAt.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        )}
      </div>
    </div>
  );
}
