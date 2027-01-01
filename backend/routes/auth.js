const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { getJwtSecret } = require("../config/jwt");

const router = express.Router();

const DEFAULT_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "admin@shopsphere.com").trim().toLowerCase();
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isBcryptHash(value) {
  return typeof value === "string" && /^\$2[aby]\$\d{2}\$/.test(value);
}

async function verifyPassword(plainPassword, storedPassword) {
  if (typeof plainPassword !== "string" || typeof storedPassword !== "string" || !storedPassword) {
    return false;
  }

  if (isBcryptHash(storedPassword)) {
    return bcrypt.compare(plainPassword, storedPassword);
  }

  return storedPassword === plainPassword;
}

async function findUserByEmail(email) {
  const normalizedEmail = email.trim().toLowerCase();
  return User.findOne({
    email: new RegExp(`^${escapeRegex(normalizedEmail)}$`, "i")
  });
}

async function ensureDemoAdmin() {
  try {
    const existingAdmin = await findUserByEmail(DEFAULT_ADMIN_EMAIL);
    if (existingAdmin) {
      return existingAdmin;
    }

    const hashedPassword = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 10);
    const adminUser = await User.create({
      email: DEFAULT_ADMIN_EMAIL,
      password: hashedPassword,
      role: "admin"
    });
    console.log(`Seeded default admin user: ${DEFAULT_ADMIN_EMAIL}`);
    return adminUser;
  } catch (error) {
    console.error("Failed to seed default admin user:", error.message);
    return null;
  }
}

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await verifyPassword(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      getJwtSecret(),
      { expiresIn: "1h" }
    );

    return res.json({ token, user: { email: user.email, role: user.role } });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Authentication failed. Please try again later." });
  }
});

router.post("/create-admin", async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await findUserByEmail(normalizedEmail);
    if (existingUser) {
      return res.status(409).json({ message: "Admin user already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const adminUser = await User.create({
      email: normalizedEmail,
      password: hashedPassword,
      role: "admin"
    });

    return res.status(201).json({
      message: "Admin user created",
      user: { id: adminUser._id, email: adminUser.email, role: adminUser.role }
    });
  } catch (error) {
    console.error("Create admin error:", error);
    return res.status(500).json({ message: "Failed to create admin user" });
  }
});

module.exports = router;
module.exports.ensureDemoAdmin = ensureDemoAdmin;
module.exports.verifyPassword = verifyPassword;
