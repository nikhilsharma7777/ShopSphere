const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authmiddleware.js");
const validateObjectId = require("../middleware/validateObjectId.js");
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
  cancelOrder,
  getAllOrdersAdmin,
} = require("../controllers/OrderController.js");
const adminMiddleware = require("../middleware/adminmiddleware.js");

router.post("/create-order", authMiddleware, createOrder);
router.get("/get-orders", authMiddleware, getOrders);
router.get(
  "/admin/all-orders",
  authMiddleware,
  adminMiddleware,
  getAllOrdersAdmin,
);
router.get(
  "/get-order/:orderId",
  authMiddleware,
  validateObjectId("orderId"),
  getOrderById,
);
router.put(
  "/update-order/:orderId",
  authMiddleware,
  adminMiddleware,
  validateObjectId("orderId"),
  updateOrderStatus,
);
router.put(
  "/cancel-order/:orderId",
  authMiddleware,
  validateObjectId("orderId"),
  cancelOrder,
);
router.delete(
  "/delete-order/:orderId",
  authMiddleware,
  adminMiddleware,
  validateObjectId("orderId"),
  deleteOrder,
);

module.exports = router;
