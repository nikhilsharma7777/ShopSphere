const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authmiddleware.js")
const adminMiddleware = require("../middleware/adminmiddleware.js")
const {
  createProduct,
  getProductById,
  updateProduct,
  deleteProduct,
  getAllProductscombined,
} = require("../controllers/productController.js");
// Get all products (search + filter + sort + pagination)
router.get("/get-all", getAllProductscombined);
// Create product
router.post("/", authMiddleware, adminMiddleware, createProduct);
// Get product by ID
router.get("/:id", getProductById);
// Update product
router.put("/:id", authMiddleware, adminMiddleware, updateProduct);
// Delete product
router.delete("/:id", authMiddleware, adminMiddleware, deleteProduct);
module.exports = router;
