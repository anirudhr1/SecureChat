const mongoose = require("mongoose");
const Message = require("../models/Message");
const User = require("../models/User");
const { getIO } = require("../socketInstance");
const { getReceiverSocketId } = require("../socket");

const sendMessage = async (req, res) => {
    try {
        const { receiver, content } = req.body;

        if (!receiver || !content) {
            return res.status(400).json({
                message: "Receiver and message are required."
            });
        }

        const receiverUser = await User.findById(receiver);

        if (!receiverUser) {
            return res.status(404).json({
                message: "Receiver not found."
            });
        }

        if (receiver === req.user.id) {
            return res.status(400).json({
                message: "You cannot send messages to yourself."
            });
        }

        // Always create as not-delivered, same as isRead's default-false
        // convention. Delivery is a separate, explicit update below.
        const message = await Message.create({
            sender: req.user.id,
            receiver,
            content
        });

        const io = getIO();
        const receiverSocketId = getReceiverSocketId(receiver);

        if (receiverSocketId) {
            message.isDelivered = true;
            await message.save();
        }

        const populatedMessage = await Message.findById(message._id)
            .populate("sender", "name email")
            .populate("receiver", "name email");

        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessage", populatedMessage);
        }

        const senderSocketId = getReceiverSocketId(req.user.id);

        if (senderSocketId) {
            io.to(senderSocketId).emit("newMessage", populatedMessage);
        }

        res.status(201).json({
            message: "Message sent successfully.",
            data: populatedMessage
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: err.message
        });

    }
};

const uploadFile = async (req, res) => {
    try {

        const { receiver } = req.body;

        if (!receiver) {
            return res.status(400).json({
                message: "Receiver is required."
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "No file uploaded."
            });
        }

        const receiverUser = await User.findById(receiver);

        if (!receiverUser) {
            return res.status(404).json({
                message: "Receiver not found."
            });
        }

        if (receiver === req.user.id) {
            return res.status(400).json({
                message: "You cannot send files to yourself."
            });
        }

        const messageType = req.file.mimetype.startsWith("image/")
            ? "image"
            : "file";

        const message = await Message.create({
            sender: req.user.id,
            receiver,

            content: "",

            fileUrl: `/uploads/${req.file.filename}`,
            fileName: req.file.originalname,
            fileType: req.file.mimetype,

            messageType
        });

        const io = getIO();
        const receiverSocketId = getReceiverSocketId(receiver);

        if (receiverSocketId) {
            message.isDelivered = true;
            await message.save();
        }

        const populatedMessage = await Message.findById(message._id)
            .populate("sender", "name email")
            .populate("receiver", "name email");

        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessage", populatedMessage);
        }

        const senderSocketId = getReceiverSocketId(req.user.id);

        if (senderSocketId) {
            io.to(senderSocketId).emit("newMessage", populatedMessage);
        }

        res.status(201).json({
            message: "File uploaded successfully.",
            data: populatedMessage
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "File upload failed."
        });

    }
};
const editMessage = async (req, res) => {

    try {

        const { id } = req.params;
        const { content } = req.body;

        if (!content || content.trim() === "") {
            return res.status(400).json({
                message: "Message content is required."
            });
        }

        const message = await Message.findById(id);

        if (!message) {
            return res.status(404).json({
                message: "Message not found."
            });
        }

        if (message.sender.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can only edit your own messages."
            });
        }

        if (message.isDeleted) {
            return res.status(400).json({
                message: "Deleted messages cannot be edited."
            });
        }

        message.content = content;
        message.isEdited = true;

        await message.save();

        const updatedMessage = await Message.findById(message._id)
            .populate("sender", "name email")
            .populate("receiver", "name email");

        const io = getIO();

        const senderSocketId = getReceiverSocketId(
            updatedMessage.sender._id.toString()
        );

        const receiverSocketId = getReceiverSocketId(
            updatedMessage.receiver._id.toString()
        );

        if (senderSocketId) {
            io.to(senderSocketId).emit("messageEdited", updatedMessage);
        }

        if (receiverSocketId) {
            io.to(receiverSocketId).emit("messageEdited", updatedMessage);
        }

        res.status(200).json({
            message: "Message updated successfully.",
            data: updatedMessage
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: err.message
        });

    }

};

const deleteForEveryone = async (req, res) => {

    try {

        const { id } = req.params;

        const message = await Message.findById(id);

        if (!message) {
            return res.status(404).json({
                message: "Message not found."
            });
        }

        if (message.sender.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can only delete your own messages."
            });
        }

        if (message.isDeleted) {
            return res.status(400).json({
                message: "Message has already been deleted."
            });
        }

        message.content = "This message was deleted.";
        message.isDeleted = true;
        message.isEdited = false;

        await message.save();

        const deletedMessage = await Message.findById(message._id)
            .populate("sender", "name email")
            .populate("receiver", "name email");

        const io = getIO();

        const senderSocketId = getReceiverSocketId(
            deletedMessage.sender._id.toString()
        );

        const receiverSocketId = getReceiverSocketId(
            deletedMessage.receiver._id.toString()
        );

        if (senderSocketId) {
            io.to(senderSocketId).emit("messageDeleted", deletedMessage);
        }

        if (receiverSocketId) {
            io.to(receiverSocketId).emit("messageDeleted", deletedMessage);
        }

        res.status(200).json({
            message: "Message deleted for everyone.",
            data: deletedMessage
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: err.message
        });

    }

};


const deleteForMe = async (req, res) => {

    try {

        const { id } = req.params;

        const message = await Message.findById(id);

        if (!message) {
            return res.status(404).json({
                message: "Message not found."
            });
        }

        const isSender = message.sender.toString() === req.user.id;
        const isReceiver = message.receiver.toString() === req.user.id;

        if (!isSender && !isReceiver) {
            return res.status(403).json({
                message: "You are not allowed to delete this message."
            });
        }

        if (isSender) {
            message.deletedFor.sender = true;
        }

        if (isReceiver) {
            message.deletedFor.receiver = true;
        }

        await message.save();

        res.status(200).json({
            message: "Message deleted for you."
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: err.message
        });

    }

};

const getConversation = async (req, res) => {

    try {

        const otherUserId = req.params.userId;

        const user = await User.findById(otherUserId);

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        const messages = await Message.find({
                $or: [
                    {
                        sender: req.user.id,
                        receiver: otherUserId,
                        "deletedFor.sender": false
                    },
                    {
                        sender: otherUserId,
                        receiver: req.user.id,
                        "deletedFor.receiver": false
                    }
                ]
            })
            .sort({ createdAt: 1 })
            .populate("sender", "name email")
            .populate("receiver", "name email");

        res.status(200).json({
            conversation: messages
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: err.message
        });

    }
};

const markMessagesAsRead = async (req, res) => {

    try {

        const otherUserId = req.params.userId;

        const result = await Message.updateMany(
            {
                sender: otherUserId,
                receiver: req.user.id,
                isRead: false
            },
            {
                isRead: true,
                isDelivered: true
            }
        );

        if (result.modifiedCount > 0) {

            const io = getIO();

            const senderSocketId = getReceiverSocketId(otherUserId);

            if (senderSocketId) {
                io.to(senderSocketId).emit("messagesRead", {
                    readerId: req.user.id,
                    senderId: otherUserId
                });
            }

        }

        res.status(200).json({
            message: "Messages marked as read.",
            modifiedCount: result.modifiedCount
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: err.message
        });

    }
};

const getChats = async (req, res) => {

    try {

        const userId = new mongoose.Types.ObjectId(req.user.id);

        const chats = await Message.aggregate([
            {
    $match: {
        $or: [
            {
                sender: userId,
                "deletedFor.sender": false
            },
            {
                receiver: userId,
                "deletedFor.receiver": false
            }
        ]
    }
},
            {
                $sort: {
                    createdAt: -1
                }
            },
            {
                $addFields: {
                    otherUser: {
                        $cond: [
                            { $eq: ["$sender", userId] },
                            "$receiver",
                            "$sender"
                        ]
                    }
                }
            },
            {
                $group: {
                    _id: "$otherUser",
                    lastMessage: { $first: "$content" },
                    lastMessageTime: { $first: "$createdAt" },
                    unreadCount: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $eq: ["$receiver", userId] },
                                        { $eq: ["$isRead", false] }
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "user"
                }
            },
            {
                $unwind: "$user"
            },
            {
                $project: {
                    _id: 0,
                    user: {
                        _id: "$user._id",
                        name: "$user.name",
                        email: "$user.email"
                    },
                    lastMessage: 1,
                    lastMessageTime: 1,
                    unreadCount: 1
                }
            },
            {
                $sort: {
                    lastMessageTime: -1
                }
            }
        ]);

        res.status(200).json(chats);

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: err.message
        });

    }

};

module.exports = {
    sendMessage,
    editMessage,
    uploadFile,
    deleteForEveryone,
    deleteForMe,
    getConversation,
    markMessagesAsRead,
    getChats
};