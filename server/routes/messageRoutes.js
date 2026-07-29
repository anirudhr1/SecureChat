const express = require("express");
const upload = require("../config/multer");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    sendMessage,
    uploadFile,
    getConversation,
    markMessagesAsRead,
    getChats,
    editMessage,
    deleteForEveryone,
    deleteForMe
} = require("../controllers/messageController");



router.post("/", authMiddleware, sendMessage);
router.post(
    "/upload",
    authMiddleware,
    upload.single("file"),
    uploadFile
);


router.get("/chats", authMiddleware, getChats);

router.get("/:userId", authMiddleware, getConversation);

router.patch("/read/:userId", authMiddleware, markMessagesAsRead);

router.patch("/:id", authMiddleware, editMessage);

router.patch("/delete/everyone/:id", authMiddleware, deleteForEveryone);

router.patch("/delete/me/:id", authMiddleware, deleteForMe);

module.exports = router;