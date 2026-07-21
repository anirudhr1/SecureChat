function ChatHeader({ selectedUser }) {
    return (
        <div className="chat-header">
            {selectedUser ? selectedUser.name : "Select a user"}
        </div>
    );
}

export default ChatHeader;
