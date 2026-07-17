require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const User = require("./models/User");

const app = express();



mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("Connected to MongoDB");
    })
    .catch((err) => {
    console.error("Full error:");
    console.error(err);

    console.error("\nCause:");
    console.error(err.cause);

    console.error("\nReason:");
    console.error(err.reason);

    console.error("\nStack:");
    console.error(err.stack);
});


app.use(express.json());



app.post("/users", async (req, res) => {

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

});   
app.get("/users", async (req, res) => {
    try {
        const users = await User.find();

        res.json(users);

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});

app.get("/users/:id", async (req, res) => {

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

});

app.put("/users/:id", async (req, res) => {

    const { name, email } = req.body;

    try {

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (name) {
            user.name = name;
        }

        if (email) {
            user.email = email;
        }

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

});
app.delete("/users/:id", async (req, res) => {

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

});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});