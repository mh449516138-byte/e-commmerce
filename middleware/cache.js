const { redis } = require("../utils/redisClient");

const cache = (keyPrefix) => async (req, res, next) => {
    const key = `${keyPrefix}:${req.originalUrl || req.url}`;

    try {
        const cachedData = await redis.get(key);
        if (cachedData) {
            console.log(`Cache hit for ${key}`);
            return res.json(JSON.parse(cachedData));
        }

        // Store original res.json to wrap it
        const originalJson = res.json;
        res.json = (data) => {
            console.log(`Caching data for ${key}`);
            redis.set(key, JSON.stringify(data), {
                EX: 3600, // Cache for 1 hour
            });
            originalJson.call(res, data);
        };

        next();
    } catch (error) {
        console.error("Redis Cache Error:", error);
        next();
    }
};

module.exports = { cache };
