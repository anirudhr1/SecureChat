import { useEffect, useRef, useState } from "react";

function MessageList({
    messages,
    selectedUser,
    currentUserId,
    startEditing,
    cancelEditing,
    saveEditedMessage,
    editingMessageId,
    editedContent,
    setEditedContent,
    deleteMessageForEveryone,
    deleteMessageForMe,
}) {
    const messagesEndRef = useRef(null);
    const [openMenu, setOpenMenu] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages]);

    useEffect(() => {
        const closeMenu = () => setOpenMenu(null);

        window.addEventListener("click", closeMenu);

        return () => window.removeEventListener("click", closeMenu);
    }, []);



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

                const isOwnMessage = senderId === currentUserId;

                const time = new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                });

                let ticks = null;

                if (isOwnMessage) {
                    if (msg.isRead) {
                        ticks = <span className="msg-ticks read">✓✓</span>;
                    } else if (msg.isDelivered) {
                        ticks = <span className="msg-ticks">✓✓</span>;
                    } else {
                        ticks = <span className="msg-ticks">✓</span>;
                    }
                }

                return (
    <div
        key={msg._id}
        className={
            isOwnMessage
                ? "message-wrapper sent-wrapper"
                : "message-wrapper received-wrapper"
        }
    >
        <div
            className={
                isOwnMessage
                    ? "message sent"
                    : "message received"
            }
        >
                        {editingMessageId === msg._id ? (
                            <>
                                <input
                                    className="edit-input"
                                    type="text"
                                    value={editedContent}
                                    autoFocus
                                    onChange={(e) =>
                                        setEditedContent(e.target.value)
                                    }
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            saveEditedMessage();
                                        }

                                        if (e.key === "Escape") {
                                            cancelEditing();
                                        }
                                    }}
                                />

                                <div className="edit-actions">
                                    <button
                                        className="save-btn"
                                        onClick={saveEditedMessage}
                                    >
                                        Save
                                    </button>

                                    <button
                                        className="cancel-btn"
                                        onClick={cancelEditing}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="msg-content">

    {msg.messageType === "text" && (
        <>
            {msg.content}

            {msg.isEdited && (
                <span className="edited-label">
                    {" "}
                    (edited)
                </span>
            )}
        </>
    )}

    {msg.messageType === "image" && (
        <div className="image-message">

            <img
                src={`http://localhost:3000${msg.fileUrl}`}
                alt={msg.fileName}
                className="chat-image"
                onClick={() => {
                    console.log("Image clicked");

                    setSelectedImage({
                        url: `http://localhost:3000${msg.fileUrl}`,
                        name: msg.fileName,
                    });
                }}
            />

            {msg.content && (
                <div className="image-caption">
                    {msg.content}
                </div>
            )}

        </div>
    )}

    {msg.messageType === "file" && (
        <a
            href={`http://localhost:3000${msg.fileUrl}`}
            target="_blank"
            rel="noreferrer"
            className="file-message"
        >
            📄 {msg.fileName}
        </a>
    )}

</div>

                {!msg.isDeleted && (
                    <div
                        className="message-actions"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            className="menu-btn"
                            onClick={(e) => {
                                e.stopPropagation();
                                setOpenMenu(
                                    openMenu === msg._id ? null : msg._id
                                );
                            }}
                        >
                            ⋮
                        </button>
                        {openMenu === msg._id && (
                            <div className="message-menu">
                                {isOwnMessage && (
                                    <button
                                        className="menu-item"
                                        onClick={() => {
                                            startEditing(msg);
                                            setOpenMenu(null);
                                        }}
                                    >
                                        Edit
                                    </button>
                                )}

                                <button
                                    className="menu-item"
                                    onClick={() => {
                                        deleteMessageForMe(msg._id);
                                        setOpenMenu(null);
                                    }}
                                >
                                    Delete for Me
                                </button>

                                {isOwnMessage && (
                                    <button
                                        className="menu-item delete"
                                        onClick={() => {
                                            deleteMessageForEveryone(msg._id);
                                            setOpenMenu(null);
                                        }}
                                    >
                                        Delete for Everyone
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                )}

                            </>
                        )}

                        <div className="message-footer">
                            <span className="msg-time">{time}</span>
                            {ticks}
                        </div>

                    </div> {/* message */}

                </div>

                );
            })}

            <div ref={messagesEndRef} />
            {selectedImage && (
    <div
        className="image-modal"
        onClick={() => setSelectedImage(null)}
    >
        <div
            className="image-modal-content"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="image-toolbar">

        <button
    className="download-image-btn"
    onClick={async () => {
        try {
            const response = await fetch(selectedImage.url);
            const blob = await response.blob();

            const blobUrl = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = blobUrl;
            link.download = selectedImage.name;

            document.body.appendChild(link);
            link.click();

            link.remove();
            window.URL.revokeObjectURL(blobUrl);
        } catch (err) {
            console.error("Download failed:", err);
        }
    }}
>
    ⬇ Download
</button>

    <button
        className="close-image-btn"
        onClick={() => setSelectedImage(null)}
    >
        ✕
    </button>

</div>

<img
    src={selectedImage.url}
    alt={selectedImage.name}
    className="fullscreen-image"
/>
        </div>
    </div>
)}
        </div>
    );
}

export default MessageList;