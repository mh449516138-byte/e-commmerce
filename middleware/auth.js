const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { redis } = require("../utils/redisClient");

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer")
    ) {
        try {
            token = req.headers.authorization.split(" ")[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            const cacheKey = `user:${decoded.id}`;

            // Try to get user from Redis
            const cachedUser = await redis.get(cacheKey);

            if (cachedUser) {
                console.log(`User cache hit for ${decoded.id}`);
                req.user = JSON.parse(cachedUser);
            } else {
                console.log(`User cache miss for ${decoded.id}. Fetching from DB...`);
                req.user = await User.findById(decoded.id).select("-password");

                if (req.user) {
                    // Cache user in Redis for 10 minutes
                    await redis.set(cacheKey, JSON.stringify(req.user), {
                        EX: 600,
                    });
                }
            }

            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: "Not authorized, token failed" });
        }
    }

    if (!token) {
        res.status(401).json({ message: "Not authorized, no token" });
    }
};

const admin = (req, res, next) => {
    if (req.user && req.user.isAdmin) {
        next();
    } else {
        res.status(401).json({ message: "Not authorized as an admin" });
    }
};

module.exports = { protect, admin };
