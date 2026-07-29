const { body, validationResult } = require("express-validator");

const registerValidation = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Name is required")
        .bail()
        .isLength({ min: 3 })
        .withMessage("Name must be at least 3 characters"),

    body("username")
        .trim()
        .notEmpty()
        .withMessage("Username is required")
        .bail()
        .isLength({ min: 3 })
        .withMessage("Username must be at least 3 characters")
        .bail()
        .matches(/^[a-zA-Z0-9._]+$/)
        .withMessage(
            "Username can only contain letters, numbers, dots and underscores"
        ),

    body("email")
        .trim()
        .isEmail()
        .withMessage("Please enter a valid email")
        .normalizeEmail(),

    body("password")
        .isLength({ min: 8 })
        .withMessage("Password must be at least 8 characters"),
];

const loginValidation = [
    body("identifier")
        .trim()
        .notEmpty()
        .withMessage("Email or Username is required"),

    body("password")
        .notEmpty()
        .withMessage("Password is required"),
];

const validate = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array(),
        });
    }

    next();
};

module.exports = {
    registerValidation,
    loginValidation,
    validate,
};