const express = require("express");
const connectDB = require("./backend/config/db.js");
const app = express();
const productRoutes = require("./backend/routes/productRoutes.js");
const userRouter = require("./backend/routes/userRouter.js")
const cartRoutes = require("./backend/routes/cartRoutes.js");
const wishlistRoutes = require("./backend/routes/wishlistRouter.js");
const orderRoutes = require("./backend/routes/orderRouter.js");
const paymentRoutes = require("./backend/routes/paymentRouter.js");
const { notFound, errorHandler } = require("./backend/middleware/errormiddleware.js");
const cors = require("cors");

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      // "https://ksp564th-5173.inc1.devtunnels.ms",
    ],
    credentials: true,
  }),
);

app.use("/api/products/", productRoutes);
app.use("/api/users", userRouter);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);

app.use(notFound);
app.use(errorHandler);
// Server
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
