import Attachment from "./Attachment";
import { UserMessageData } from "./types";

interface UserMessageProps {
  message: UserMessageData;
}

export default function UserMessage({ message }: UserMessageProps) {
  return (
    <div className="flex justify-end">
      <div className="max-w-3xl space-y-3">
        {message.attachments && message.attachments.length > 0 && (
          <div className="space-y-2">
            {message.attachments.map((attachment) => (
              <Attachment key={attachment.id} attachment={attachment} />
            ))}
          </div>
        )}

        {message.text && (
          <div className="rounded-2xl rounded-br-md bg-gradient-to-br from-primary to-secondary px-5 py-3 text-white shadow-lg shadow-primary/20">
            <p className="whitespace-pre-wrap wrap-break-word font-medium">
              {message.text}
            </p>
          </div>
        )}

        {message.createdAt && (
          <p className="text-right text-xs text-muted-foreground">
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
