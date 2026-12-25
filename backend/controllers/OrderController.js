const mongoose = require("mongoose");
const Order = require("../models/Order.js");
const Product = require("../models/Product");

const createOrder = async (req, res) => {
  try {
    const {
      items,
      shippingAddress,
      city,
      phoneNumber,
      pinCode,
      state,
      paymentMethod,
    } = req.body;

    // Validate required fields
    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      !shippingAddress ||
      !city ||
      !phoneNumber ||
      !pinCode ||
      !state ||
      !paymentMethod
    ) {
      return res.status(400).json({
        message: "Invalid or missing order details",
      });
    }

    // Validate payment method
    if (!["COD", "Mock", "Razorpay"].includes(paymentMethod)) {
      return res.status(400).json({
        message: "Invalid payment method",
      });
    }

    let totalAmount = 0;
    const orderItems = [];
    const productsToUpdate = [];

    // Fetch products, validate stock, and calculate prices
    for (const item of items) {
      if (
        !item.product ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return res.status(400).json({
          message: "Invalid product ID or quantity",
        });
      }

      const productData = await Product.findById(item.product);

      if (!productData) {
        return res.status(404).json({
          message: "Product not found",
        });
      }

      // Stock availability check
      if (productData.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for "${productData.name}". Available: ${productData.stock}`,
        });
      }

      const price = productData.price;

      if (typeof price !== "number" || price < 0) {
        return res.status(400).json({
          message: "Invalid product price",
        });
      }

      const selectedSize =
        (item.size && item.size.trim()) || productData.sizes?.[0] || "UK 8";

      const itemTotal = price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        product: productData._id,
        size: selectedSize,
        quantity: item.quantity,
        price: price,
      });

      productsToUpdate.push({
        productDoc: productData,
        qty: item.quantity,
      });
    }

    // Create order
    const newOrder = await Order.create({
      user: req.user.id,
      items: orderItems,
      totalAmount,
      shippingAddress,
      city,
      phoneNumber,
      pinCode,
      state,
      paymentMethod,
    });

    // Deduct ordered stock
    for (const entry of productsToUpdate) {
      entry.productDoc.stock = Math.max(0, entry.productDoc.stock - entry.qty);
      await entry.productDoc.save();
    }

    return res.status(201).json({
      message: "Order created successfully",
      order: newOrder,
    });
  } catch (error) {
    console.error("Error creating order:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user.id,
    })
      .populate("items.product")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message:
        orders.length === 0
          ? "No orders found for this user"
          : "Orders fetched successfully",
      orders,
    });
  } catch (error) {
    console.error("Error fetching orders:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const getOrderById = async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const order = await Order.findById(orderId).populate("items.product");

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    return res.status(200).json({
      message: "Order fetched successfully",
      order,
    });
  } catch (error) {
    console.error("Error fetching order:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { orderStatus } = req.body;

    const validStatuses = [
      "Pending",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!validStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Mark COD payment as Paid when Delivered
    if (orderStatus === "Delivered" && order.paymentMethod === "COD") {
      order.paymentStatus = "Paid";
    }

    order.orderStatus = orderStatus;
    await order.save();

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    next(error);
  }
};

const deleteOrder = async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const order = await Order.findByIdAndDelete(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    return res.status(200).json({
      message: "Order deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting order:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const orderId = req.params.orderId;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Order ID",
      });
    }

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
        message: "You are not authorized to cancel this order",
      });
    }

    if (!["Pending", "Processing"].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an order with status "${order.orderStatus}"`,
      });
    }

    // Restore stock for each item in the order
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product) {
        product.stock += item.quantity;
        await product.save();
      }
    }

    order.orderStatus = "Cancelled";
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order cancelled and product stock restored",
      order,
    });
  } catch (error) {
    console.error("Error cancelling order:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getAllOrdersAdmin = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("items.product")
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "All orders fetched successfully",
      orders,
    });
  } catch (error) {
    console.error("Error fetching all orders:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
  cancelOrder,
  getAllOrdersAdmin,
};