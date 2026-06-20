const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Activity = require("../models/Activity");

function signToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET || "dev-secret",
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
}

async function register(req, res) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ message: "Email already registered." });

    const passwordHash = await bcrypt.hash(password, 12);
    const kdfSalt = crypto.randomBytes(16).toString("hex");
    const user = await User.create({ name, email, passwordHash, kdfSalt });

    await Activity.create({ user: user._id, action: "REGISTER", details: "Account created", ipAddress: req.ip });

    res.status(201).json({
      token: signToken(user),
      user: { id: user._id, name: user.name, email: user.email, kdfSalt: user.kdfSalt }
    });
  } catch (error) {
    res.status(500).json({ message: "Registration failed.", error: error.message });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || "").toLowerCase() });

    if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    await Activity.create({ user: user._id, action: "LOGIN", details: "User logged in", ipAddress: req.ip });

    res.json({
      token: signToken(user),
      user: { id: user._id, name: user.name, email: user.email, kdfSalt: user.kdfSalt, settings: user.settings }
    });
  } catch (error) {
    res.status(500).json({ message: "Login failed.", error: error.message });
  }
}

async function me(req, res) {
  res.json({ user: req.user });
}

module.exports = { register, login, me };
