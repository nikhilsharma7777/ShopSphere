const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authmiddleware.js");
const validateObjectId = require("../middleware/validateObjectId.js");

const {
  createMockPayment,
  simulatePaymentSuccess,
  simulatePaymentFailure,
} = require("../controllers/paymentController.js");

router.post("/mock-payment/:orderId",authMiddleware,validateObjectId("orderId"),createMockPayment,);
router.post("/mock-payment/:orderId/success",authMiddleware,validateObjectId("orderId"),simulatePaymentSuccess,);
router.post("/mock-payment/:orderId/failure",authMiddleware,validateObjectId("orderId"),simulatePaymentFailure,);

module.exports = router;
