const User = require("../models/user.model.js");
const adminMiddleware = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);
        
        if (!user) {
            return res.status(403).json({
                sucess: false,
                message: "user not found",
            });
        }

        if (user.role !== "admin") {
            return res.status(401).json({
                sucess: false,
                message: "Acess denied. Admin only",
            });
        }
        next()
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    }
}
module.exports = adminMiddleware;
