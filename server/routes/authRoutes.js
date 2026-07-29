    const express = require("express");

    const router = express.Router();

    const authController = require("../controllers/authController");
    const { loginLimiter } = require("../middleware/rateLimiter");

    const {
        registerValidation,
        loginValidation,
        validate
    } = require("../validators/authValidator");

    router.post(
        "/register",
        registerValidation,
        validate,
        authController.register
    );

    router.post(
        "/login",
        loginLimiter,
        loginValidation,
        validate,
        authController.login
    );

    module.exports = router;