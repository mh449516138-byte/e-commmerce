const express = require("express");
const {
    addOrderItems,
    getOrderById,
    updateOrderToPaid,
    getOrders,
    updateOrderToDelivered,
} = require("../controller/orderController");
const { protect, admin } = require("../middleware/auth");
const { orderLimiter } = require("../middleware/rateLimiter");

const router = express.Router();

router.route("/").post(protect, orderLimiter, addOrderItems).get(protect, getOrders);
router.route("/:id").get(protect, getOrderById);
router.route("/:id/pay").put(protect, updateOrderToPaid);
router.route("/:id/deliver").put(protect, admin, updateOrderToDelivered);

module.exports = router;
