const User = require("../models/User");

// Get All Users
const getUsers = async (req, res) => {
    try {
        const users = await User.find().select(
            "_id name username email"
        );

        res.json(users);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// Get Single User
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select(
            "_id name username email"
        );

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        res.json(user);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// Update User
const updateUser = async (req, res) => {
    const { name, username, email } = req.body;

    try {
        if (req.user.id !== req.params.id) {
            return res.status(403).json({
                message: "You can only update your own account.",
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        if (name) {
            user.name = name.trim();
        }

        if (username) {
            const trimmedUsername = username.trim().toLowerCase();

            const existingUsername = await User.findOne({
                username: trimmedUsername,
                _id: { $ne: user._id },
            });

            if (existingUsername) {
                return res.status(400).json({
                    message: "Username already exists",
                });
            }

            user.username = trimmedUsername;
        }

        if (email) {
            user.email = email.trim().toLowerCase();
        }

        await user.save();

        res.json({
            message: "User updated successfully",
            user: {
                id: user._id,
                name: user.name,
                username: user.username,
                email: user.email,
            },
        });
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// Delete User
const deleteUser = async (req, res) => {
    try {
        if (req.user.id !== req.params.id) {
            return res.status(403).json({
                message: "You can only delete your own account.",
            });
        }

        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        res.json({
            message: "User deleted successfully",
        });
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

module.exports = {
    getUsers,
    getUserById,
    updateUser,
    deleteUser,
};