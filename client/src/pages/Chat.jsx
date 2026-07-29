import { useEffect, useRef, useState } from "react";
import api from "../api/axios";
import socket from "../socket/socket";

import Sidebar from "../components/Sidebar";
import ChatHeader from "../components/ChatHeader";
import MessageList from "../components/MessageList";
import MessageInput from "../components/MessageInput";

import "../styles/Chat.css";

const TYPING_TIMEOUT = 1000;
const MARK_READ_DEBOUNCE = 400;

function Chat() {
    const [users, setUsers] = useState([]);
    const [chatList, setChatList] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState("");
    const [editingMessageId, setEditingMessageId] = useState(null);
    const [editedContent, setEditedContent] = useState("");

    const [onlineUsers, setOnlineUsers] = useState([]);
    const [isPartnerTyping, setIsPartnerTyping] = useState(false);

    const isTypingRef = useRef(false);
    const typingTimeoutRef = useRef(null);

    const markAsReadTimeoutRef = useRef(null);
    const pendingReadUserIdRef = useRef(null);

    const token = localStorage.getItem("token");
    const currentUserId = localStorage.getItem("userId");

    useEffect(() => {
    fetchUsers();
    fetchChats();
}, []);

    // Cleanup any pending timers on unmount.
    useEffect(() => {
        return () => {
            clearTimeout(typingTimeoutRef.current);
            clearTimeout(markAsReadTimeoutRef.current);
        };
    }, []);

    // Connection lifecycle: connect + join once per session,
    // independent of which conversation is open.
useEffect(() => {
    if (!currentUserId) return;

    const handleConnect = () => {
        console.log("Socket connected:", socket.id);
        console.log("Emitting join:", currentUserId);

        socket.emit("join", currentUserId);
    };

    const handleOnlineUsers = (onlineUserIds) => {
        console.log("Received online users:", onlineUserIds);
        setOnlineUsers(onlineUserIds);
    };

    // Register listeners first
    socket.on("connect", handleConnect);
    socket.on("onlineUsers", handleOnlineUsers);

    // Connect socket
    socket.connect();

    // If already connected (React StrictMode / remount), emit immediately
    if (socket.connected) {
        handleConnect();
    }

    return () => {
        socket.off("connect", handleConnect);
        socket.off("onlineUsers", handleOnlineUsers);
        socket.disconnect();
    };
}, [currentUserId]);

    useEffect(() => {
        if (!currentUserId) return;

        const handleNewMessage = (newMessage) => {
             fetchChats();
            if (!selectedUser) return;

            const senderId =
                typeof newMessage.sender === "object"
                    ? newMessage.sender._id
                    : newMessage.sender;

            const receiverId =
                typeof newMessage.receiver === "object"
                    ? newMessage.receiver._id
                    : newMessage.receiver;

            const isCurrentConversation =
                (senderId === selectedUser._id &&
                    receiverId === currentUserId) ||
                (senderId === currentUserId &&
                    receiverId === selectedUser._id);

            if (!isCurrentConversation) return;

            setMessages((prev) => {
                const exists = prev.some(
                    (msg) => msg._id === newMessage._id
                );

                if (exists) return prev;

                return [...prev, newMessage];
            });

            setIsPartnerTyping(false);
            

            // I'm the receiver and actively viewing this conversation.
            // Debounced so a burst of messages only triggers one PATCH.
            if (receiverId === currentUserId) {
                scheduleMarkAsRead(senderId);
            }
        };

        const handleTyping = ({ from }) => {
            if (selectedUser && from === selectedUser._id) {
                setIsPartnerTyping(true);
            }
        };

        const handleStopTyping = ({ from }) => {
            if (selectedUser && from === selectedUser._id) {
                setIsPartnerTyping(false);
            }
        };

        const handleMessagesRead = ({ readerId, senderId }) => {
            if (senderId !== currentUserId) return;

            setMessages((prev) =>
                prev.map((msg) => {
                    const msgSenderId =
                        typeof msg.sender === "object"
                            ? msg.sender._id
                            : msg.sender;

                    const msgReceiverId =
                        typeof msg.receiver === "object"
                            ? msg.receiver._id
                            : msg.receiver;

                    if (
                        msgSenderId === currentUserId &&
                        msgReceiverId === readerId
                    ) {
                        return { ...msg, isRead: true, isDelivered: true };
                    }

                    return msg;
                })
            );
        };

        const handleMessagesDelivered = ({ receiverId, senderId }) => {
            if (senderId !== currentUserId) return;
            if (!selectedUser || selectedUser._id !== receiverId) return;

            setMessages((prev) =>
                prev.map((msg) => {
                    const msgSenderId =
                        typeof msg.sender === "object"
                            ? msg.sender._id
                            : msg.sender;

                    const msgReceiverId =
                        typeof msg.receiver === "object"
                            ? msg.receiver._id
                            : msg.receiver;

                    if (
                        msgSenderId === currentUserId &&
                        msgReceiverId === receiverId
                    ) {
                        return { ...msg, isDelivered: true };
                    }

                    return msg;
                })
            );
        };

function handleMessageEdited(updatedMessage) {
    setMessages((prev) =>
        prev.map((msg) =>
            msg._id === updatedMessage._id ? updatedMessage : msg
        )
    );

    fetchChats();
}

function handleMessageDeleted(deletedMessage) {
    setMessages((prev) =>
        prev.map((msg) =>
            msg._id === deletedMessage._id ? deletedMessage : msg
        )
    );

    fetchChats();
}
            socket.on("newMessage", handleNewMessage);
            socket.on("typing", handleTyping);
            socket.on("stopTyping", handleStopTyping);
            socket.on("messagesRead", handleMessagesRead);
            socket.on("messagesDelivered", handleMessagesDelivered);
            socket.on("messageEdited", handleMessageEdited);
            socket.on("messageDeleted", handleMessageDeleted);

        return () => {
                socket.off("newMessage", handleNewMessage);
                socket.off("typing", handleTyping);
                socket.off("stopTyping", handleStopTyping);
                socket.off("messagesRead", handleMessagesRead);
                socket.off("messagesDelivered", handleMessagesDelivered);
                socket.off("messageEdited", handleMessageEdited);
                socket.off("messageDeleted", handleMessageDeleted);
            };
    }, [selectedUser, currentUserId]);

    async function fetchUsers() {
        try {
            const response = await api.get("/users", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setUsers(response.data);
        } catch (error) {
            console.error(error.response?.data || error.message);
        }
    }

    async function fetchChats() {
    try {
        const response = await api.get("/messages/chats", {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        setChatList(response.data);
    } catch (error) {
        console.error(error.response?.data || error.message);
    }
}

    async function markAsRead(otherUserId) {
        try {
            await api.patch(
                `/messages/read/${otherUserId}`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
        } catch (error) {
            console.error(error.response?.data || error.message);
        }
    }

    // Coalesces multiple rapid "I received a message in an open
    // conversation" triggers into a single PATCH request.
    function scheduleMarkAsRead(otherUserId) {
        pendingReadUserIdRef.current = otherUserId;

        if (markAsReadTimeoutRef.current) return;

        markAsReadTimeoutRef.current = setTimeout(() => {
            markAsReadTimeoutRef.current = null;

            if (pendingReadUserIdRef.current) {
                markAsRead(pendingReadUserIdRef.current);
                pendingReadUserIdRef.current = null;
            }
        }, MARK_READ_DEBOUNCE);
    }

    function stopOutgoingTyping() {
        clearTimeout(typingTimeoutRef.current);

        if (selectedUser && isTypingRef.current) {
            socket.emit("stopTyping", {
                to: selectedUser._id,
                from: currentUserId,
            });
        }

        isTypingRef.current = false;
    }

    async function fetchConversation(user) {
        try {
            stopOutgoingTyping();
            setIsPartnerTyping(false);

            setSelectedUser(user);

            const response = await api.get(`/messages/${user._id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

           setMessages(response.data.conversation);

await markAsRead(user._id);
await fetchChats();
        } catch (error) {
            console.error(error.response?.data || error.message);
        }
    }

    function handleTypingInput() {
        if (!selectedUser) return;

        if (!isTypingRef.current) {
            isTypingRef.current = true;
            socket.emit("typing", {
                to: selectedUser._id,
                from: currentUserId,
            });
        }

        clearTimeout(typingTimeoutRef.current);

        typingTimeoutRef.current = setTimeout(() => {
            isTypingRef.current = false;
            socket.emit("stopTyping", {
                to: selectedUser._id,
                from: currentUserId,
            });
        }, TYPING_TIMEOUT);
    }

    async function handleSendMessage(e) {
        e.preventDefault();

        if (!selectedUser || message.trim() === "") return;

        stopOutgoingTyping();

        try {
            const response = await api.post(
                "/messages",
                {
                    receiver: selectedUser._id,
                    content: message,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setMessages((prev) => {
                const exists = prev.some(
                    (msg) => msg._id === response.data.data._id
                );

                if (exists) return prev;

                return [...prev, response.data.data];
            });

            setMessage("");

        await fetchChats();
        } catch (error) {
            console.error(error.response?.data || error.message);
        }
    }

    async function handleFileUpload(e) {

    const file = e.target.files[0];

    if (!file || !selectedUser) return;

    try {

        const formData = new FormData();

        formData.append("file", file);
        formData.append("receiver", selectedUser._id);

        const response = await api.post(
            "/messages/upload",
            formData,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "multipart/form-data",
                },
            }
        );

        setMessages((prev) => {
    const exists = prev.some(
        (msg) => msg._id === response.data.data._id
    );

    if (exists) return prev;

    return [...prev, response.data.data];
});

        await fetchChats();

        e.target.value = "";

    } catch (error) {

        console.error(error.response?.data || error.message);

    }
}


    function startEditing(msg) {
    setEditingMessageId(msg._id);
    setEditedContent(msg.content);
}

function cancelEditing() {
    setEditingMessageId(null);
    setEditedContent("");
}


        
        async function saveEditedMessage() {
    if (!editingMessageId || editedContent.trim() === "") return;

    try {
        const response = await api.patch(
            `/messages/${editingMessageId}`,
            {
                content: editedContent,
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        setMessages((prev) =>
            prev.map((msg) =>
                msg._id === editingMessageId ? response.data.data : msg
            )
        );
        await fetchChats();
        
        setEditingMessageId(null);
        setEditedContent("");
    } catch (error) {
        console.error(error.response?.data || error.message);
    }
}
async function deleteMessageForEveryone(messageId) {

    console.log("Delete button clicked:", messageId);

    try {

        const response = await api.patch(
            `/messages/delete/everyone/${messageId}`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        console.log("Delete API response:", response);

        setMessages((prev) =>
            prev.map((msg) =>
                msg._id === messageId ? response.data.data : msg
            )
        );

        await fetchChats();

    } catch (error) {

        console.error("Delete API error:");

        if (error.response) {
            console.error("Status:", error.response.status);
            console.error("Data:", error.response.data);
        } else {
            console.error(error.message);
        }

    }

}

async function deleteMessageForMe(messageId) {

    try {

        await api.patch(
            `/messages/delete/me/${messageId}`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        setMessages((prev) =>
            prev.filter((msg) => msg._id !== messageId)
        );

        await fetchChats();

    } catch (error) {

        console.error(error.response?.data || error.message);

    }

}

    const isSelectedUserOnline = selectedUser
        ? onlineUsers.includes(selectedUser._id)
        : false;

    return (
        <div className="chat-container">
            <Sidebar
                users={users}
                chatList={chatList}
                selectedUser={selectedUser}
                onSelectUser={fetchConversation}
                currentUserId={currentUserId}
                onlineUsers={onlineUsers}
            />

            <div className="chat-area">
                <ChatHeader
                    selectedUser={selectedUser}
                    isOnline={isSelectedUserOnline}
                    isTyping={isPartnerTyping}
                />
                <MessageList
                    messages={messages}
                    selectedUser={selectedUser}
                    currentUserId={currentUserId}
                    startEditing={startEditing}
                    cancelEditing={cancelEditing}
                    saveEditedMessage={saveEditedMessage}
                    editingMessageId={editingMessageId}
                    editedContent={editedContent}
                    setEditedContent={setEditedContent}
                    deleteMessageForEveryone={deleteMessageForEveryone}
                    deleteMessageForMe={deleteMessageForMe}
                />

                <MessageInput
                    message={message}
                    setMessage={setMessage}
                    handleSendMessage={handleSendMessage}
                    handleFileUpload={handleFileUpload}
                    selectedUser={selectedUser}
                    onTyping={handleTypingInput}
                />
            </div>
        </div>
    );
}

export default Chat;