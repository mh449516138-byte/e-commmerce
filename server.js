const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");
const cluster = require("cluster");
const os = require("os");
const connectDB = require("./config/db");
const { connectRedis } = require("./utils/redisClient");
const mongoSanitize = require("./middleware/mongoSanitize");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

dotenv.config();

const app = express();

// Security Middleware
app.use(helmet());
app.use(mongoSanitize);
app.set("trust proxy", 1);
app.use(cors());
app.use(express.json());

// Routes need to be loaded after connections in startServer to avoid middleware errors
// But for testing, we can define them here and handle connection in setup.

const initializeRoutes = () => {
    const authRoutes = require("./routes/auth");
    const productRoutes = require("./routes/products");
    const cartRoutes = require("./routes/cart");
    const orderRoutes = require("./routes/orders");
    const { apiLimiter } = require("./middleware/rateLimiter");

    app.use("/api", apiLimiter);
    app.use("/api/auth", authRoutes);
    app.use("/api/products", productRoutes);
    app.use("/api/cart", cartRoutes);
    app.use("/api/orders", orderRoutes);

    app.get("/", (req, res) => {
        res.send("API is running...");
    });

    app.use(notFound);
    app.use(errorHandler);
};

if (require.main === module) {
    const numCPUs = os.cpus().length;

    if (cluster.isPrimary) {
        console.log(`Primary ${process.pid} is running`);
        for (let i = 0; i < numCPUs; i++) {
            cluster.fork();
        }
        cluster.on("exit", (worker) => {
            console.log(`Worker ${worker.process.pid} died. Spawning a new worker...`);
            cluster.fork();
        });
    } else {
        async function startServer() {
            try {
                await connectDB();
                await connectRedis();

                initializeRoutes();

                const PORT = process.env.PORT || 5000;
                app.listen(PORT, () => {
                    console.log(`Worker ${process.pid} started. Server running on port ${PORT}`);
                });
            } catch (error) {
                console.error(`Worker ${process.pid} failed to start:`, error);
                process.exit(1);
            }
        }
        startServer();
    }
} else {
    // For testing: initialization happens in test setup
    initializeRoutes();
}

module.exports = app;
