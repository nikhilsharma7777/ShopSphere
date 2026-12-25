const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authmiddleware.js")

const {
  addToCart,
  getCart,updateCartQuantity,removeFromCart, clearCart
} = require("../controllers/CartController.js");

router.post("/add-cart", authMiddleware, addToCart);
router.get("/get-cart", authMiddleware, getCart);
router.put("/update-cart/:productId", authMiddleware, updateCartQuantity);
router.delete("/remove-from-cart/:productId", authMiddleware, removeFromCart);
router.delete("/clear-cart", authMiddleware, clearCart);
module.exports = router;