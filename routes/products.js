const express = require("express");
const {
    getProducts,
    getProductById,
    deleteProduct,
    createProduct,
    updateProduct,
} = require("../controller/productController");
const { cache } = require("../middleware/cache");
const { protect, admin } = require("../middleware/auth");

const router = express.Router();

router.route("/").get(cache("products"), getProducts).post(protect, admin, createProduct);
router
    .route("/:id")
    .get(getProductById)
    .delete(protect, admin, deleteProduct)
    .put(protect, admin, updateProduct);

module.exports = router;
