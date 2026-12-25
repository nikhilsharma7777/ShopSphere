const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authmiddleware")
const { registerUser, loginUser,getMyProfile ,updateMyProfile,changePassword,forgotPassword,verifyOTP,resetPassword} = require("../controllers/userController");

router.post("/register", registerUser);
router.post("/login",loginUser)
router.get("/me", authMiddleware, getMyProfile)
router.put("/me", authMiddleware, updateMyProfile);
router.put("/change-password", authMiddleware, changePassword)
router.post("/forget-password",forgotPassword)
router.post("/verify-otp",verifyOTP)
router.post("/reset-password", resetPassword)


module.exports = router;
