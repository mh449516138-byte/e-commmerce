const express = require("express");
const {
    registerUser,
    authUser,
    getUserProfile,
    updateUserProfile,
    getUsers,
    deleteUser,
} = require("../controller/authController");
const { authLimiter } = require("../middleware/rateLimiter");
const { protect, admin } = require("../middleware/auth");

const router = express.Router();

router.route("/").post(registerUser).get(protect, admin, getUsers);
router.post("/login", authLimiter, authUser);
router
    .route("/profile")
    .get(protect, getUserProfile)
    .put(protect, updateUserProfile);
router.route("/:id").delete(protect, admin, deleteUser);

module.exports = router;
