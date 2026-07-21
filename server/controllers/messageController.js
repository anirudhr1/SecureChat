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

        const message = await Message.create({
            sender: req.user.id,
            receiver,
            content
        });

        const populatedMessage = await Message.findById(message._id)
            .populate("sender", "name email")
            .populate("receiver", "name email");

        const io = getIO();

        const receiverSocketId = getReceiverSocketId(receiver);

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
                    receiver: otherUserId
                },
                {
                    sender: otherUserId,
                    receiver: req.user.id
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
                isRead: true
            }
        );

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
                        { sender: userId },
                        { receiver: userId }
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
    getConversation,
    markMessagesAsRead,
    getChats
};