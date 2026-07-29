import { useRef } from "react";

function MessageInput({
    message,
    setMessage,
    handleSendMessage,
    handleFileUpload,
    selectedUser,
    onTyping,
}) {
    const fileInputRef = useRef(null);

    return (
        <form className="message-box" onSubmit={handleSendMessage}>
            <button
                type="button"
                className="attach-btn"
                disabled={!selectedUser}
                onClick={() => fileInputRef.current.click()}
            >
                📎
            </button>

            <input
                ref={fileInputRef}
                type="file"
                hidden
                onChange={handleFileUpload}
            />

            <input
                type="text"
                placeholder="Type a message..."
                value={message}
                disabled={!selectedUser}
                onChange={(e) => {
                    setMessage(e.target.value);
                    onTyping();
                }}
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