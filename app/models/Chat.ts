import mongoose from "mongoose";

const WordAnalysisSchema = new mongoose.Schema(
  {
    meaning: String,
    wordType: String,
    root: String,
    grammaticalParsing: String,
    correction: String,
    reason: String,
  },
  { _id: false },
);

const MessageAttachmentSchema = new mongoose.Schema(
  {
    id: String,
    name: String,
    size: Number,
    type: String,
    url: String,
  },
  { _id: false },
);

const UserMessageSchema = new mongoose.Schema(
  {
    id: String,
    text: String,
    attachments: [MessageAttachmentSchema],
    createdAt: Date,
  },
  { _id: false },
);

const AIMessageSchema = new mongoose.Schema(
  {
    id: String,
    structured: {
      type: Map,
      of: WordAnalysisSchema,
    },
    text: String,
    createdAt: Date,
  },
  { _id: false },
);

const MessageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ["user", "assistant"],
    required: true,
  },
  userMessage: UserMessageSchema,
  aiMessage: AIMessageSchema,
});

const ChatSchema = new mongoose.Schema({
  messages: [MessageSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

ChatSchema.pre("save", function () {
  this.updatedAt = new Date();
});

const Chat = mongoose.models.Chat || mongoose.model("Chat", ChatSchema);

export default Chat;
