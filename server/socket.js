const connectedUsers = new Map();

function initializeSocket(io) {

    io.on("connection", (socket) => {

        console.log("User connected:", socket.id);

        socket.on("join", (userId) => {

            connectedUsers.set(userId, socket.id);

            console.log(`User ${userId} joined`);

        });

        socket.on("disconnect", () => {

            for (const [userId, socketId] of connectedUsers.entries()) {

                if (socketId === socket.id) {
                    connectedUsers.delete(userId);
                    break;
                }

            }

            console.log("User disconnected:", socket.id);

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