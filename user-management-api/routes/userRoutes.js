import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import generateToken from "../utils/generateToken.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// REGISTER
router.post("/register", async (req, res) => {
  const { firstName, lastName, email, password, role } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) return res.status(400).json({ message: "User already exists" });

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    firstName,
    lastName,
    email,
    password: hashedPassword,
    role: role || "user"
  });

  res.status(201).json({
    _id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    token: generateToken(user),
  });
});

// LOGIN
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (user && await bcrypt.compare(password, user.password)) {
    const accessToken = generateToken(user);
    const refreshToken = jwt.sign(
      { id: user._id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("jwt_refresh", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.json({
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      token: accessToken,
    });
  }

  res.status(401).json({ message: "Invalid email or password" });
});

// REFRESH TOKEN
router.get("/refresh", async (req, res) => {
  const refreshToken = req.cookies.jwt_refresh;
  if (!refreshToken) return res.status(401).json({ message: "No refresh token" });

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) return res.status(401).json({ message: "Invalid token user missing" });

    const newAccessToken = generateToken(user);
    return res.json({ token: newAccessToken });

  } catch (e) {
    return res.status(401).json({ message: "Refresh expired, login again" });
  }
});

// PROFILE
router.get("/profile", protect, async (req, res) => {
  res.json(req.user);
});

// GET ALL USERS (ADMIN)
router.get("/", protect, authorize("admin"), async (req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
});

// UPDATE ROLE (ADMIN)
router.patch("/:id/role", protect, authorize("admin"), async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });

  const { role } = req.body;
  if (!["user", "admin"].includes(role))
    return res.status(400).json({ message: "Invalid role" });

  user.role = role;
  await user.save();

  res.json({ message: "Role updated successfully", user });
});

// DELETE USER (ADMIN)
router.delete("/:id", protect, authorize("admin"), async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });

  await User.findByIdAndDelete(req.params.id);
  res.json({ message: "User deleted successfully" });
});

// ✅ LOGOUT (FIXED)
router.post("/logout", (req, res) => {
  res.clearCookie("jwt_refresh", {
    httpOnly: true,
    secure: false,   // true in production
    sameSite: "strict",
    path: "/",
  });

  res.json({ message: "Logged out" });
});

export default router;