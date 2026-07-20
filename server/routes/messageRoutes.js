const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    sendMessage,
    getConversation,
    markMessagesAsRead,
    getChats
} = require("../controllers/messageController");

router.post("/", authMiddleware, sendMessage);

router.patch("/read/:userId", authMiddleware, markMessagesAsRead);

router.get("/chats", authMiddleware, getChats);

router.get("/:userId", authMiddleware, getConversation);

module.exports = router;