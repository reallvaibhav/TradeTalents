import mongoose, { Schema } from "mongoose";

const messageSchema = new Schema(
  {
    chatId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Chat",
    },
    sender: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    content: {
      type: String,
      trim: true,
      required: false, // Make it optional in case it's just an attachment
    },
    attachments: [
      {
        name: String,
        url: String,
      }
    ],
  },
  { timestamps: true }
);

export const Message = mongoose.model("Message", messageSchema);
