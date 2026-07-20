const User = require("../models/User");

// Get All Users
const getUsers = async (req, res) => {
    try {
        const users = await User.find();

        res.json(users);

    } catch (err) {

        res.status(500).json({
            message: err.message
        });

    }
};

// Get Single User
const getUserById = async (req, res) => {

    try {

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json(user);

    } catch (err) {

        res.status(500).json({
            message: err.message
        });

    }

};

// Update User
const updateUser = async (req, res) => {

    const { name, email } = req.body;

    try {
        if (req.user.id !== req.params.id) {
    return res.status(403).json({
        message: "You can only update your own account."
    });
}
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (name) user.name = name;
        if (email) user.email = email;

        await user.save();

        res.json({
            message: "User updated successfully",
            user: {
        id: user._id,
        name: user.name,
        email: user.email
    }
            
        });

    } catch (err) {

        res.status(500).json({
            message: err.message
        });

    }

};

// Delete User
const deleteUser = async (req, res) => {

    try {
        if (req.user.id !== req.params.id) {
    return res.status(403).json({
        message: "You can only delete your own account."
    });
}
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            message: "User deleted successfully"
            
        });

    } catch (err) {

        res.status(500).json({
            message: err.message
        });

    }

};

module.exports = {
    getUsers,
    getUserById,
    updateUser,
    deleteUser
};