const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const register = async (req, res) => {
    try {
        const { name, username, email, password } = req.body;

        if (!name || !username || !email || !password) {
            return res.status(400).json({
                message: "All fields are required",
            });
        }

        const trimmedName = name.trim();
        const trimmedUsername = username.trim().toLowerCase();
        const trimmedEmail = email.trim().toLowerCase();

        const existingEmail = await User.findOne({
            email: trimmedEmail,
        });

        if (existingEmail) {
            return res.status(400).json({
                message: "Email already exists",
            });
        }

        const existingUsername = await User.findOne({
            username: trimmedUsername,
        });

        if (existingUsername) {
            return res.status(400).json({
                message: "Username already exists",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: trimmedName,
            username: trimmedUsername,
            email: trimmedEmail,
            password: hashedPassword,
        });

        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                name: user.name,
                username: user.username,
                email: user.email,
            },
        });
    } catch (err) {
        console.error(err);

        res.status(500).json({
            message: err.message,
        });
    }
};

const login = async (req, res) => {
    try {
        const { identifier, password } = req.body;

        if (!identifier || !password) {
            return res.status(400).json({
                message: "Email/Username and password are required",
            });
        }

        const loginIdentifier = identifier.trim().toLowerCase();

        const user = await User.findOne({
            $or: [
                { email: loginIdentifier },
                { username: loginIdentifier },
            ],
        }).select("+password");

        if (!user) {
            return res.status(400).json({
                message: "Invalid credentials",
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid credentials",
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d",
            }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                username: user.username,
                email: user.email,
            },
        });
    } catch (err) {
        console.error(err);

        res.status(500).json({
            message: err.message,
        });
    }
};

module.exports = {
    register,
    login,
};