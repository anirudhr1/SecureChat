import { useState } from "react";

function Sidebar({
    users,
    chatList,
    selectedUser,
    onSelectUser,
    currentUserId,
    onlineUsers,
}) {
    const onlineSet = new Set(onlineUsers);
    const [search, setSearch] = useState("");

    // Existing chats only
    const sortedUsers = chatList
        .map((chat) => chat.user)
        .filter((user) => user._id !== currentUserId)
        .sort((a, b) => {
            const chatA = chatList.find(
                (chat) => chat.user._id === a._id
            );

            const chatB = chatList.find(
                (chat) => chat.user._id === b._id
            );

            return (
                new Date(chatB.lastMessageTime) -
                new Date(chatA.lastMessageTime)
            );
        });

    // Search by name or username
    const searchTerm = search.trim().toLowerCase();

    const searchResults = searchTerm
        ? users.filter((user) => {
              if (user._id === currentUserId) return false;

              return (
                  user.name.toLowerCase().includes(searchTerm) ||
                  user.username.toLowerCase().includes(searchTerm)
              );
          })
        : [];

    return (
        <div className="sidebar">
            <h2>SecureChat</h2>

            <input
                type="text"
                className="search-input"
                placeholder="Search by name or @username..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            {searchTerm && (
                <div className="search-results">
                    {searchResults.length === 0 ? (
                        <div className="no-search-results">
                            No users found
                        </div>
                    ) : (
                        searchResults.map((user) => {
                            const isOnline = onlineSet.has(user._id);

                            return (
                                <div
                                    key={user._id}
                                    className="user search-user"
                                    onClick={() => {
                                        onSelectUser(user);
                                        setSearch("");
                                    }}
                                >
                                    <div className="avatar">
                                        {user.name
                                            .charAt(0)
                                            .toUpperCase()}

                                        <span
                                            className={`status-dot ${
                                                isOnline
                                                    ? "online"
                                                    : "offline"
                                            }`}
                                        />
                                    </div>

                                    <div className="user-info">
                                        <span className="user-name">
                                            {user.name}
                                        </span>

                                        <span className="user-username">
                                            @{user.username}
                                        </span>
                                    </div>
                                </div>
                            );
                        })
                    )}

                    <hr className="search-divider" />
                </div>
            )}

            {sortedUsers.length === 0 ? (
                <div className="no-chats">
                    No conversations yet.
                </div>
            ) : (
                sortedUsers.map((user) => {
                    const isOnline = onlineSet.has(user._id);

                    const chat = chatList.find(
                        (c) => c.user._id === user._id
                    );

                    return (
                        <div
                            key={user._id}
                            className={`user ${
                                selectedUser?._id === user._id
                                    ? "active"
                                    : ""
                            }`}
                            onClick={() => onSelectUser(user)}
                        >
                            <div className="avatar">
                                {user.name
                                    .charAt(0)
                                    .toUpperCase()}

                                <span
                                    className={`status-dot ${
                                        isOnline
                                            ? "online"
                                            : "offline"
                                    }`}
                                />
                            </div>

                            <div className="user-info">
                                <div className="user-header">
                                    <span className="user-name">
                                        {user.name}
                                    </span>

                                    {chat?.unreadCount > 0 && (
                                        <span className="unread-badge">
                                            {chat.unreadCount}
                                        </span>
                                    )}
                                </div>

                                <div className="user-username">
                                    @{user.username}
                                </div>

                                <div className="last-message">
                                    {chat?.lastMessage ??
                                        "No messages yet"}
                                </div>
                            </div>
                        </div>
                    );
                })
            )}
        </div>
    );
}

export default Sidebar;