const Message = require("./models/Message");

const connectedUsers = new Map();

function broadcastOnlineUsers(io) {
    io.emit("onlineUsers", Array.from(connectedUsers.keys()));
}

function initializeSocket(io) {
    io.on("connection", (socket) => {

        socket.on("join", async (userId) => {

            connectedUsers.set(userId, socket.id);

            broadcastOnlineUsers(io);

            // Delivered-on-Reconnect: catch up any messages that were
            // sent to this user while they were offline.
            try {

                const undeliveredMessages = await Message.find({
                    receiver: userId,
                    isDelivered: false
                });

                if (undeliveredMessages.length > 0) {

                    const senderIds = [
                        ...new Set(
                            undeliveredMessages.map((msg) => msg.sender.toString())
                        )
                    ];

                    await Message.updateMany(
                        {
                            receiver: userId,
                            isDelivered: false
                        },
                        {
                            isDelivered: true
                        }
                    );

                    senderIds.forEach((senderId) => {

                        const senderSocketId = connectedUsers.get(senderId);

                        if (senderSocketId) {
                            io.to(senderSocketId).emit("messagesDelivered", {
                                receiverId: userId,
                                senderId
                            });
                        }

                    });

                }

            } catch (err) {
                console.error("Error marking messages delivered on reconnect:", err);
            }

        });

        socket.on("typing", ({ to, from }) => {

            const receiverSocketId = connectedUsers.get(to);

            if (receiverSocketId) {
                io.to(receiverSocketId).emit("typing", { from });
            }

        });

        socket.on("stopTyping", ({ to, from }) => {

            const receiverSocketId = connectedUsers.get(to);

            if (receiverSocketId) {
                io.to(receiverSocketId).emit("stopTyping", { from });
            }

        });

        socket.on("disconnect", () => {

            for (const [userId, socketId] of connectedUsers.entries()) {

                if (socketId === socket.id) {
                    connectedUsers.delete(userId);
                    break;
                }

            }

            broadcastOnlineUsers(io);

        });

    });

}

function getReceiverSocketId(userId) {
    return connectedUsers.get(userId);
}

module.exports = {
    initializeSocket,
    getReceiverSocketId
};