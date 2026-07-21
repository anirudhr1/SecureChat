import { useEffect, useState } from "react";
import api from "../api/axios";
import socket from "../socket/socket";

import Sidebar from "../components/Sidebar";
import ChatHeader from "../components/ChatHeader";
import MessageList from "../components/MessageList";
import MessageInput from "../components/MessageInput";

import "../styles/Chat.css";

function Chat() {
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("token");
    const currentUserId = localStorage.getItem("userId");

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        if (!currentUserId) return;

        socket.connect();

        socket.emit("join", currentUserId);

        const handleNewMessage = (newMessage) => {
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

            if (isCurrentConversation) {
                setMessages((prev) => {
                    const exists = prev.some(
                        (msg) => msg._id === newMessage._id
                    );

                    if (exists) return prev;

                    return [...prev, newMessage];
                });
            }
        };

        socket.on("newMessage", handleNewMessage);

        return () => {
            socket.off("newMessage", handleNewMessage);
            socket.disconnect();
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

    async function fetchConversation(user) {
        try {
            setSelectedUser(user);

            const response = await api.get(`/messages/${user._id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setMessages(response.data.conversation);
        } catch (error) {
            console.error(error.response?.data || error.message);
        }
    }

    async function handleSendMessage(e) {
        e.preventDefault();

        if (!selectedUser || message.trim() === "") return;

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
        } catch (error) {
            console.error(error.response?.data || error.message);
        }
    }

    return (
        <div className="chat-container">
            <Sidebar
                users={users}
                selectedUser={selectedUser}
                onSelectUser={fetchConversation}
                currentUserId={currentUserId}
            />

            <div className="chat-area">
                <ChatHeader selectedUser={selectedUser} />

                <MessageList
                    messages={messages}
                    selectedUser={selectedUser}
                    currentUserId={currentUserId}
                />

                <MessageInput
                    message={message}
                    setMessage={setMessage}
                    handleSendMessage={handleSendMessage}
                    selectedUser={selectedUser}
                />
            </div>
        </div>
    );
}

export default Chat;