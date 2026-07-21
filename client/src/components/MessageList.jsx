function MessageList({ messages, selectedUser, currentUserId }) {
    if (!selectedUser) {
        return (
            <div className="messages">
                <div className="placeholder">
                    Select a user to start chatting.
                </div>
            </div>
        );
    }

    if (messages.length === 0) {
        return (
            <div className="messages">
                <div className="placeholder">
                    No messages yet.
                </div>
            </div>
        );
    }

    return (
        <div className="messages">
            {messages.map((msg) => {

                const senderId =
                    typeof msg.sender === "object"
                        ? msg.sender._id
                        : msg.sender;

                return (
                    <div
                        key={msg._id}
                        className={
                            senderId === currentUserId
                                ? "message sent"
                                : "message received"
                        }
                    >
                        {msg.content}
                    </div>
                );

            })}
        </div>
    );
}

export default MessageList;