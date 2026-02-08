const Cart = require("../models/Cart");
const Product = require("../models/Product");

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res, next) => {
    const keyword = req.query.keyword
        ? req.query.keyword.toLowerCase()
        : null;

    try {
        let cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            cart = await Cart.create({ user: req.user._id, cartItems: [], totalPrice: 0 });
        }

        if (keyword) {
            const filteredItems = cart.cartItems.filter(item =>
                item.name.toLowerCase().includes(keyword)
            );
            // Return a virtual filtered view or just the full cart with filtered items?
            // Usually search in cart should just show matching items but retain the cart structure.
            return res.json({
                ...cart.toObject(),
                cartItems: filteredItems
            });
        }

        res.json(cart);
    } catch (error) {
        next(error);
    }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
const addItemToCart = async (req, res, next) => {
    const { productId, qty } = req.body;

    if (qty <= 0) {
        res.status(400);
        return next(new Error("Quantity must be greater than 0"));
    }

    try {
        const product = await Product.findById(productId);

        if (!product) {
            res.status(404);
            throw new Error("Product not found");
        }

        if (product.countInStock < qty) {
            res.status(400);
            throw new Error("Insufficient stock");
        }

        let cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            cart = new Cart({ user: req.user._id, cartItems: [], totalPrice: 0 });
        }

        const existItem = cart.cartItems.find((x) => x.product.toString() === productId);

        if (existItem) {
            // Check if total requested quantity exceeds stock
            if (product.countInStock < existItem.qty + qty) {
                res.status(400);
                throw new Error(`Insufficient stock. You already have ${existItem.qty} in cart.`);
            }
            existItem.qty += qty;
        } else {
            cart.cartItems.push({
                product: product._id,
                name: product.name,
                image: product.imageUrl,
                price: product.price,
                qty,
            });
        }

        cart.totalPrice = cart.cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);

        await cart.save();
        res.status(201).json(cart);
    } catch (error) {
        next(error);
    }
};

// @desc    Update quantity of an item in cart
// @route   PUT /api/cart
// @access  Private
const updateCartQty = async (req, res, next) => {
    const { productId, qty } = req.body;

    if (qty <= 0) {
        res.status(400);
        return next(new Error("Quantity must be greater than 0"));
    }

    try {
        const product = await Product.findById(productId);

        if (!product) {
            res.status(404);
            throw new Error("Product not found");
        }

        if (product.countInStock < qty) {
            res.status(400);
            throw new Error("Insufficient stock");
        }

        const cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            res.status(404);
            throw new Error("Cart not found");
        }

        const existItem = cart.cartItems.find((x) => x.product.toString() === productId);

        if (existItem) {
            existItem.qty = qty;
            cart.totalPrice = cart.cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
            await cart.save();
            res.json(cart);
        } else {
            res.status(404);
            throw new Error("Item not found in cart");
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
// @access  Private
const removeItemFromCart = async (req, res, next) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id });

        if (cart) {
            cart.cartItems = cart.cartItems.filter((x) => x.product.toString() !== req.params.productId);
            cart.totalPrice = cart.cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
            await cart.save();
            res.json(cart);
        } else {
            res.status(404);
            throw new Error("Cart not found");
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Clear cart
// @route   DELETE /api/cart/clear
// @access  Private
const clearCart = async (req, res, next) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id });

        if (cart) {
            cart.cartItems = [];
            cart.totalPrice = 0;
            await cart.save();
            res.json(cart);
        } else {
            res.status(404);
            throw new Error("Cart not found");
        }
    } catch (error) {
        next(error);
    }
};

module.exports = { getCart, addItemToCart, updateCartQty, removeItemFromCart, clearCart };
