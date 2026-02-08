const express = require("express");
const {
    getCart,
    addItemToCart,
    updateCartQty,
    removeItemFromCart,
    clearCart,
} = require("../controller/cartController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.route("/").get(protect, getCart).post(protect, addItemToCart).put(protect, updateCartQty);
router.route("/clear").delete(protect, clearCart);
router.route("/:productId").delete(protect, removeItemFromCart);

module.exports = router;
