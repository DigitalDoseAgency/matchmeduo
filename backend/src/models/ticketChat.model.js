import mongoose from "mongoose";

const ticketChat = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    message: {
      type: String,
    },
    ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      required: true,
    },
    image: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

export const TicketChat = mongoose.model("TicketChat", ticketChat);
