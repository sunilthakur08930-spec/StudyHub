import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protectRoute = async (req, res, next) => {
	const token = req.cookies?.token;

	if (!token) {
		return res.status(401).json({ message: "Unauthorized: no token provided" });
	}

	try {
		const decoded = jwt.verify(token, process.env.JWT_SECRET);
		const userId = decoded.userId ?? decoded.id;
		const user = await User.findById(userId).select("-password");

		if (!user) {
			return res.status(401).json({ message: "Unauthorized: user not found" });
		}

		req.user = user;
		return next();
	} catch (error) {
		return res.status(401).json({ message: "Unauthorized: invalid token" });
	}
};
