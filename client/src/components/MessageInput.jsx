function MessageInput({
    message,
    setMessage,
    handleSendMessage,
    selectedUser,
}) {
    return (
        <form className="message-box" onSubmit={handleSendMessage}>
            <input
                type="text"
                placeholder="Type a message..."
                value={message}
                disabled={!selectedUser}
                onChange={(e) => setMessage(e.target.value)}
            />

            <button
                type="submit"
                disabled={!selectedUser}
            >
                Send
            </button>
        </form>
    );
}

export default MessageInput;
