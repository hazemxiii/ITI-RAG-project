import AIMessage from "./AIMessage";
import UserMessage from "./UserMessage";
import { ChatMessage } from "./types";

interface ChatProps {
  messages: ChatMessage[];
}

export default function Chat({ messages }: ChatProps) {
  return (
    <section className="flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-8">
        {messages.map((message) =>
          message.role === "user" ? (
            <UserMessage key={message.id} message={message} />
          ) : (
            <AIMessage key={message.id} message={message} />
          ),
        )}
      </div>
    </section>
  );
}
