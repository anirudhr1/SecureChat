const User = require("../models/User");

// Create User
const createUser = async (req, res) => {

    const { name, email } = req.body;

    if (!name || !email) {
        return res.status(400).json({
            message: "Name and email are required"
        });
    }

    try {

        const user = await User.create({
            name,
            email
        });

        res.status(201).json({
            message: "User added successfully",
            user
        });

    } catch (err) {

        res.status(500).json({
            message: err.message
        });

    }

};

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
            user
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

        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            message: "User deleted successfully",
            user
        });

    } catch (err) {

        res.status(500).json({
            message: err.message
        });

    }

};

module.exports = {
    createUser,
    getUsers,
    getUserById,
    updateUser,
    deleteUser
};