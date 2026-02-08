const { createClient } = require("redis");

const redis = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
  socket: {
    reconnectStrategy: (retries) => {
      if (retries > 5) {
        console.log("Redis connection failed. Caching disabled.");
        return false; // Stop retrying after 5 attempts
      }
      return 1000; // Retry every 1s
    }
  }
});

redis.on("error", (err) => {
  // Only log if it's not a connection refused error to avoid spam
  if (err.code !== 'ECONNREFUSED') {
    console.log("Redis Error:", err);
  }
});

const connectRedis = async () => {
  try {
    if (!redis.isOpen) {
      await redis.connect();
      console.log("Connected to Redis");
    }
  } catch (error) {
    console.log("Could not connect to Redis. Continuing without cache.");
  }
};

module.exports = { redis, connectRedis };
