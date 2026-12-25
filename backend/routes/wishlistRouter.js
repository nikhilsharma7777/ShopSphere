const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authmiddleware');
const {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
  clearWishlist,
} = require("../controllers/wishlistController");

router.post('/add-wishlist', authMiddleware, addToWishlist);
router.get('/get-wishlist', authMiddleware, getWishlist);
router.delete('/remove/:productId', authMiddleware, removeFromWishlist);
router.delete('/clear-wishlist', authMiddleware, clearWishlist); 

module.exports = router;