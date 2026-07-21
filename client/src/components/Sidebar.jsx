function Sidebar({ users, selectedUser, onSelectUser, currentUserId }) {
    return (
        <div className="sidebar">
            <h2>SecureChat</h2>

            {users
                .filter((user) => user._id !== currentUserId)
                .map((user) => (
                    <div
                        key={user._id}
                        className={`user ${selectedUser?._id === user._id ? "active" : ""}`}
                        onClick={() => onSelectUser(user)}
                    >
                        <div className="avatar">
                            {user.name.charAt(0).toUpperCase()}
                        </div>

                        <span>{user.name}</span>
                    </div>
                ))}
        </div>
    );
}

export default Sidebar;
