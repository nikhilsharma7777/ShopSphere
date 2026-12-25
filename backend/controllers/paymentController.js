const mongoose = require("mongoose");
const Order = require("../models/Order.js");

const createMockPayment = async (req, res) => {
  try {
    // Get order ID from URL parameters
    const orderId = req.params.orderId;

    // Validate order ID
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Order ID",
      });
    }

    // Find order
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check order ownership
    const userId = req.user.id;

    if (order.user.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this order",
      });
    }

    // Check payment method
    if (order.paymentMethod !== "Mock") {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    // Check if order is cancelled
    if (order.orderStatus === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Order has been cancelled",
      });
    }

    // Check payment status (only block if already Paid)
    if (order.paymentStatus === "Paid") {
      return res.status(400).json({
        success: false,
        message: "Order is already paid",
      });
    }

    // Prevent duplicate payment initiation while Pending
    if (order.mockPaymentId && order.paymentStatus === "Pending") {
      return res.status(400).json({
        success: false,
        message: "Mock payment has already been initiated for this order",
        mockPaymentId: order.mockPaymentId,
      });
    }

    // Generate mock payment ID
    const mockPaymentId = "MOCK_PAY_" + Date.now();

    // Save payment ID
    order.mockPaymentId = mockPaymentId;

    await order.save();

    // Send response
    return res.status(200).json({
      success: true,
      message: "Mock payment created successfully",
      payment: {
        mockPaymentId: mockPaymentId,
        orderId: order._id,
        amount: order.totalAmount,
        currency: "INR",
        paymentStatus: order.paymentStatus,
      },
    });
  } catch (error) {
    console.error("Mock payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const simulatePaymentSuccess = async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const { mockPaymentId } = req.body;

    // 1. Validate Order ID and mockPaymentId presence
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Order ID",
      });
    }

    if (!mockPaymentId) {
      return res.status(400).json({
        success: false,
        message: "mockPaymentId is required",
      });
    }

    // 2. Find order and check ownership
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this order",
      });
    }

    // 3. Guard against cancelled, non-Mock, or already-paid orders
    if (order.orderStatus === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cannot pay for a cancelled order",
      });
    }

    if (order.paymentMethod !== "Mock") {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    if (order.paymentStatus === "Paid") {
      return res.status(400).json({
        success: false,
        message: "Order is already paid",
      });
    }

    // 4. Verify mockPaymentId matches what the backend generated
    if (!order.mockPaymentId || order.mockPaymentId !== mockPaymentId) {
      return res.status(400).json({
        success: false,
        message: "Payment verification failed. Invalid mockPaymentId",
      });
    }

    // 5. Update payment and order status
    order.paymentStatus = "Paid";
    if (order.orderStatus === "Pending") {
      order.orderStatus = "Processing";
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Payment verified and marked as Paid",
      order: {
        orderId: order._id,
        mockPaymentId: order.mockPaymentId,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
        totalAmount: order.totalAmount,
      },
    });
  } catch (error) {
    console.error("Simulate payment success error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const simulatePaymentFailure = async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const { mockPaymentId, reason } = req.body;

    // 1. Validate Order ID and mockPaymentId presence
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Order ID",
      });
    }

    if (!mockPaymentId) {
      return res.status(400).json({
        success: false,
        message: "mockPaymentId is required",
      });
    }

    // 2. Find order and check ownership
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this order",
      });
    }

    // 3. Guard against cancelled, non-Mock, or already-paid orders
    if (order.orderStatus === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Order has been cancelled",
      });
    }

    if (order.paymentMethod !== "Mock") {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    if (order.paymentStatus === "Paid") {
      return res.status(400).json({
        success: false,
        message: "Cannot mark an already paid order as failed",
      });
    }

    // 4. Verify mockPaymentId matches what the backend generated
    if (!order.mockPaymentId || order.mockPaymentId !== mockPaymentId) {
      return res.status(400).json({
        success: false,
        message: "Invalid mockPaymentId",
      });
    }

    // 5. Mark payment as Failed (orderStatus stays Pending so user can retry)
    order.paymentStatus = "Failed";
    await order.save();

    return res.status(200).json({
      success: true,
      message: reason || "Mock payment marked as Failed",
      order: {
        orderId: order._id,
        mockPaymentId: order.mockPaymentId,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
      },
    });
  } catch (error) {
    console.error("Simulate payment failure error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = { createMockPayment, simulatePaymentSuccess, simulatePaymentFailure };
  