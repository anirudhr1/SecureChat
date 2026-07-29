function ChatHeader({ selectedUser, isOnline, isTyping }) {
    if (!selectedUser) {
        return (
            <div className="chat-header">
                <div className="chat-header-name">
                    SecureChat
                </div>

                <div className="chat-header-status offline">
                    Select a conversation
                </div>
            </div>
        );
    }

    return (
        <div className="chat-header">
            <div className="chat-header-name">
                {selectedUser.name}
            </div>

            <div
                className={`chat-header-status ${
                    isTyping
                        ? "typing"
                        : isOnline
                        ? "online"
                        : "offline"
                }`}
            >
                {isTyping
                    ? "Typing..."
                    : isOnline
                    ? "Online"
                    : "Offline"}
            </div>
        </div>
    );
}

export default ChatHeader;