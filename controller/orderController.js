const Order = require("../models/Order");
const Product = require("../models/Product");
const Cart = require("../models/Cart");

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const addOrderItems = async (req, res, next) => {
    const {
        orderItems,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
    } = req.body;

    if (orderItems && orderItems.length === 0) {
        res.status(400);
        return next(new Error("No order items"));
    }

    const session = await Order.startSession();
    session.startTransaction();

    try {
        // 1. Check stock for all items
        for (const item of orderItems) {
            const product = await Product.findById(item.product).session(session);
            if (!product) {
                res.status(404);
                throw new Error(`Product ${item.name} not found`);
            }
            if (product.countInStock < item.qty) {
                res.status(400);
                throw new Error(`Insufficient stock for ${item.name}`);
            }
        }

        // 2. Create the order
        const order = new Order({
            orderItems,
            user: req.user._id,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            taxPrice,
            shippingPrice,
            totalPrice,
        });

        const createdOrder = await order.save({ session });

        // 3. Deduct stock from products
        for (const item of orderItems) {
            await Product.findByIdAndUpdate(
                item.product,
                { $inc: { countInStock: -item.qty } },
                { session }
            );
        }

        // 4. Clear user's cart
        await Cart.findOneAndUpdate(
            { user: req.user._id },
            { $set: { cartItems: [], totalPrice: 0 } },
            { session }
        );

        // Commit the transaction
        await session.commitTransaction();
        session.endSession();

        res.status(201).json(createdOrder);
    } catch (error) {
        // Rollback the transaction on error
        await session.abortTransaction();
        session.endSession();
        next(error);
    }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id).populate("user", "name email");

        if (order) {
            res.json(order);
        } else {
            res.status(404);
            throw new Error("Order not found");
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Update order to paid
// @route   PUT /api/orders/:id/pay
// @access  Private
const updateOrderToPaid = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);

        if (order) {
            order.isPaid = true;
            order.paidAt = Date.now();
            order.paymentResult = {
                id: req.body.id,
                status: req.body.status,
                update_time: req.body.update_time,
                email_address: req.body.payer ? req.body.payer.email_address : "",
            };

            const updatedOrder = await order.save();

            res.json(updatedOrder);
        } else {
            res.status(404);
            throw new Error("Order not found");
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Get all orders or user orders
// @route   GET /api/orders
// @access  Private
const getOrders = async (req, res, next) => {
    const pageSize = 10;
    const page = Number(req.query.pageNumber) || 1;

    const filter = {};
    if (!req.user.isAdmin) {
        filter.user = req.user._id;
    }

    if (req.query.isPaid) {
        filter.isPaid = req.query.isPaid === "true";
    }

    if (req.query.isDelivered) {
        filter.isDelivered = req.query.isDelivered === "true";
    }

    try {
        const count = await Order.countDocuments({ ...filter });
        const orders = await Order.find({ ...filter })
            .populate("user", "id name")
            .limit(pageSize)
            .skip(pageSize * (page - 1))
            .sort({ createdAt: -1 }); // Newest first

        res.json({ orders, page, pages: Math.ceil(count / pageSize) });
    } catch (error) {
        next(error);
    }
};

// @desc    Update order to delivered
// @route   PUT /api/orders/:id/deliver
// @access  Private/Admin
const updateOrderToDelivered = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);

        if (order) {
            order.isDelivered = true;
            order.deliveredAt = Date.now();

            const updatedOrder = await order.save();

            res.json(updatedOrder);
        } else {
            res.status(404);
            throw new Error("Order not found");
        }
    } catch (error) {
        next(error);
    }
};

module.exports = {
    addOrderItems,
    getOrderById,
    updateOrderToPaid,
    getOrders,
    updateOrderToDelivered,
};
