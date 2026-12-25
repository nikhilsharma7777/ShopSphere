const express = require("express");
const connectDB = require("./backend/config/db.js");
const productRoutes = require("./backend/routes/productRoutes.js");
const userRouter = require("./backend/routes/userRouter.js");
const cartRoutes = require("./backend/routes/cartRoutes.js");
const wishlistRoutes = require("./backend/routes/wishlistRouter.js");
const orderRoutes = require("./backend/routes/orderRouter.js");
const paymentRoutes = require("./backend/routes/paymentRouter.js");
const {
  notFound,
  errorHandler,
} = require("./backend/middleware/errormiddleware.js");
const cors = require("cors");

const app = express();

// Middleware
app.use(express.json());

app.use(
  cors({
    origin: ["http://localhost:5173", /\.vercel\.app$/],
    credentials: true,
  }),
);

// Health check route
app.get("/", (req, res) => {
  res.send("ShopSphere API is running...");
});

// Ensure MongoDB connects BEFORE any API route runs on Vercel cold starts
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    res.status(500).json({ message: "Database connection failed", error: error.message });
  }
});

// API Routes
app.use("/api/products", productRoutes);
app.use("/api/users", userRouter);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

// Run local server only outside production (Vercel handles serverless exports)
if (process.env.NODE_ENV !== "production") {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;