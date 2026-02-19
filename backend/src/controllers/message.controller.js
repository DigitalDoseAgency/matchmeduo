import Message from "../models/messages.model.js";

const sendMessage = (req, res) => {
  try {
    const { receiverId, message } = req.body;
    const { senderId } = req.user._id;
    const msg = new Message({
      senderId,
      receiverId,
      message,
    });
    msg.save();
    return res.status(201).json({
      message: "Message sent successfully",
      payload: msg,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error,
    });
  }
};
const getAllMessages = async (id) => {
  try {
    // console.log(senderId);
    const messages = await Message.find({
      $or: [{ senderId: id }, { receiverId: id }],
    });
    // console.log(messages);
    return messages;
  } catch (error) {
    console.log(error);
    return null;
  }
};
const getChat = async (user1Id, user2Id) => {
  try {
    const messages = await Message.find({
      $or: [
        { $and: [{ senderId: user1Id }, { receiverId: user2Id }] },
        { $and: [{ senderId: user2Id }, { receiverId: user1Id }] },
      ],
    });
    return messages;
  } catch (error) {
    console.log(error);
    return null;
  }
};

export { sendMessage, getAllMessages, getChat };
