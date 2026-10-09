import { Ticket } from "../models/ticket.model.js";
import { Admin } from "../models/admin.model.js";
import * as fs from "fs";
import cron from "node-cron";
import { io, users } from "../socket.js";
import { sendNotification } from "../utils/notify.js";

export const createTicket = async (req, res) => {
  try {
    const userId = req.user._id;
    const { category, subject, description, contactMode, contact } = req.body;
    if (!category || !subject || !description || !contactMode || !contact) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const imagespath1 = req.files?.[0]?.path;
    const imagespath2 = req.files?.[1]?.path;

    // adminassign
    const admins = await Admin.find({ role: "admin" }).sort({ _id: 1 });
    if (!admins.length) {
      return res.status(400).json({ message: "No admin available" });
    }

    const lastTicket = await Ticket.findOne().sort({ createdAt: -1 });
    let assignedAdmin;

    if (!lastTicket) {
      assignedAdmin = admins[0];
    } else {
      const lastAdminIndex = admins.findIndex((admin) =>
        admin._id.equals(lastTicket.adminId),
      );
      const nextIndex = (lastAdminIndex + 1) % admins.length;
      assignedAdmin = admins[nextIndex];
    }

    const ticketData = {
      userId,
      category,
      subject,
      description,
      contactMode,
      contact,
      images: [imagespath1, imagespath2],
      adminId: assignedAdmin._id,
    };
    const ticket = new Ticket(ticketData);
    await ticket.save();
    if (ticket) {
      return res
        .status(201)
        .json({ message: "Ticket created successfully", ticket });
    }
    return res.status(400).json({ message: "Ticket creation failed" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getTickets = async (req, res) => {
  try {
    const id = req.user._id;
    const tickets = await Ticket.find({ userId: id })
      .populate("adminId", "adminname")
      .sort({ createdAt: -1 });
    if (tickets) {
      return res
        .status(200)
        .json({ message: "Tickets fetched successfully", tickets });
    }
    return res.status(400).json({ message: "Tickets not found" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
export const getAllTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find()
      .populate("userId", "firstname lastname email")
      .populate("adminId", "adminname")
      .sort({ createdAt: -1 });
    if (tickets) {
      return res
        .status(200)
        .json({ message: "Tickets fetched successfully", tickets });
    }
    return res.status(400).json({ message: "Tickets not found" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateTicketStatus = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { status, priority, adminId } = req.body;

    const ticket = await Ticket.findByIdAndUpdate(
      ticketId,
      { status, priority, adminId },
      { new: true },
    );

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }
    if (status) {
      await sendNotification(
        io,
        users,
        ticket.userId,
        "ticket",
        `Your Ticket ${ticket.subject} status is updated to ${status}`,
      );
    }

    return res
      .status(200)
      .json({ message: "Ticket updated successfully", ticket });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const reopenTicket = async (req, res) => {
  try {
    const { subject, description, category, ticketId } = req.body;
    // oldimage delete
    const oldimage = await Ticket.findOne({ _id: ticketId }, { images: 1 });
    if (!oldimage) {
      return res.status(404).json({ message: "Ticket not found" });
    }
    if (oldimage.images && oldimage.images.length > 0) {
      oldimage.images.forEach((image) => {
        try {
          if (image) fs.unlinkSync(image);
        } catch (err) {
          console.error(err);
        }
      });
    }
    const imagespath1 = req.files?.[0]?.path;
    const imagespath2 = req.files?.[1]?.path;
    const ticket = await Ticket.findByIdAndUpdate(
      ticketId,
      {
        subject,
        description,
        category,
        images: [imagespath1, imagespath2],
        reopencount: 1,
        status: "open",
      },
      { new: true },
    );
    return res.status(200).json({ message: "Ticket Reopened", ticket });
  } catch (error) {
    console.log(error);
  }
};

export const deleteTicket = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }
    // remove images from the server
    if (ticket.images && ticket.images.length > 0) {
      ticket.images.forEach((image) => {
        try {
          if (image) fs.unlinkSync(image);
        } catch (err) {
          console.error(err);
        }
      });
    }
    await Ticket.findByIdAndDelete(ticketId);

    return res.status(200).json({ message: "Ticket deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Auto-delete tickets older than 30 days - runs daily at midnight
cron.schedule("0 0 * * *", async () => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const oldTickets = await Ticket.find({
      createdAt: { $lt: thirtyDaysAgo },
    });

    for (const ticket of oldTickets) {
      if (ticket.images && ticket.images.length > 0) {
        ticket.images.forEach((image) => {
          try {
            fs.unlinkSync(image);
          } catch (err) {
            console.error(err);
          }
        });
      }
    }

    const result = await Ticket.deleteMany({
      createdAt: { $lt: thirtyDaysAgo },
    });
    console.log(
      `Auto-deleted ${result.deletedCount} tickets older than 30 days`,
    );
  } catch (error) {
    console.error("Error in auto-delete cron job:", error.message);
  }
});
