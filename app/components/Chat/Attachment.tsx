import { FileText, FileImage, FileArchive, File } from "lucide-react";

import { MessageAttachment } from "./types";

interface AttachmentProps {
  attachment: MessageAttachment;
}

export default function Attachment({ attachment }: AttachmentProps) {
  function getIcon() {
    if (attachment.type.startsWith("image/")) return <FileImage size={18} className="text-primary" />;

    if (attachment.type.includes("zip") || attachment.type.includes("rar"))
      return <FileArchive size={18} className="text-primary" />;

    if (attachment.type.includes("pdf") || attachment.type.includes("text"))
      return <FileText size={18} className="text-primary" />;

    return <File size={18} className="text-primary" />;
  }

  return (
    <a
      href={attachment.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 rounded-xl border border-border bg-surface/50 backdrop-blur-sm p-3 hover:bg-card/80 hover:border-primary/30 transition-all shadow-md"
    >
      {getIcon()}

      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-white">{attachment.name}</p>

        <p className="text-xs text-muted-foreground">
          {(attachment.size / 1024).toFixed(1)} KB
        </p>
      </div>
    </a>
  );
}
