import { AddOns } from "../models/addOns.model.js";
import { User } from "../models/user.model.js";
import { Notification } from "../models/notification.model.js";
import { io, users } from "../socket.js";
import { logAdminActivity } from "../utils/activityLogger.js";

export const createAddOn = async (req, res) => {
  try {
    const { name, price } = req.body;
    const addOn = new AddOns({ name, price });
    await addOn.save();

    // Broadcast notification — single doc with all userIds
    const allUsers = await User.find({ active: true }, "_id");
    const allUserIds = allUsers.map((u) => u._id);
    const inrPrice = price.find((p) => p.currency === "INR")?.value;
    const message = `🆕 New Add-On "${name}" is now available${inrPrice ? ` starting at ₹${inrPrice}` : ""}! Check it out and upgrade your experience.`;
    const meta = { addOnId: addOn._id, addOnName: name };

    const notification = await Notification.create({ userIds: allUserIds, type: "addon", message, meta });

    const payload = { _id: notification._id, type: "addon", message, meta, isRead: false, createdAt: notification.createdAt };
    allUserIds.forEach((uid) => {
      const socketId = users.get(uid.toString());
      if (socketId) io.to(socketId).emit("notification:new", payload);
    });

    await logAdminActivity({
      req,
      action: "create",
      module: "addOn",
      entityType: "addon",
      entityId: addOn._id,
      updatedValues: addOn
    });

    res.status(201).json({ message: "AddOns created successfully", data: addOn });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const getAllAddOns=async (req,res)=>{
    try {
        const addOns=await AddOns.find();
        res.status(200).json({message: "AddOns fetched successfully",data:addOns});
    } catch (error) {
        res.status(500).json({message:error.message});
    }
}
export const deleteAddOn=async (req,res)=>{
    try {
        const {id}=req.params;
        const addOn=await AddOns.findByIdAndDelete(id);
        if (!addOn) {
            return res.status(404).json({ message: "AddOn not found" });
        }

        await logAdminActivity({
          req,
          action: "delete",
          module: "addOn",
          entityType: "addon",
          entityId: id,
          previousValues: addOn
        });

        res.status(200).json({ message: "AddOn deleted successfully",data:addOn});
    } catch (error) {
        res.status(500).json({message:error.message});
    }
}
export const updateAddOn=async (req,res)=>{
    try {
        const {id}=req.params;
        const existingAddOn = await AddOns.findById(id);
        if (!existingAddOn) {
            return res.status(404).json({ message: "AddOn not found" });
        }

        const addOn=await AddOns.findByIdAndUpdate(id,req.body,{new:true});

        await logAdminActivity({
          req,
          action: "update",
          module: "addOn",
          entityType: "addon",
          entityId: id,
          previousValues: existingAddOn,
          updatedValues: addOn
        });

        res.status(200).json({ message: "AddOn updated successfully",data:addOn});
    } catch (error) {
        res.status(500).json({message:error.message});
    }
}