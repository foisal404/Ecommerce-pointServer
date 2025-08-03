import e, { Request, RequestHandler, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import {
  createUser,
  findUserByEmail,
  updateUserByEmail,
} from "../models/UserModel";
import dotenv from "dotenv";
import { generateOTP } from "../utils/generateOtp";
import { sendOTPEmail, sendResetPasswordEmail } from "../utils/mailer";
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET!;

// register user  and send OTP
export const register = async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    return res.status(400).json({ error: "Email already in use" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await createUser(email, hashedPassword, name);

    const otp = generateOTP();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const userUpdated = await updateUserByEmail(email, { otp, otpExpiresAt });

    await sendOTPEmail(email, otp);

    res.status(201).json({ message: "User registered, OTP sent", userUpdated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
};

// login user and return token
export const login: RequestHandler = async (req, res) => {
  const { email, password } = req.body || {};

  if (!email) {
    res.status(400).json({ error: "Email is required" });
    return;
  }

  if (!password) {
    res.status(400).json({ error: "Password is required" });
    return;
  }

  const user = await findUserByEmail(email);
  if (!user) {
    res.status(401).json({ error: "User not found" });
    return;
  }

  if (!(await bcrypt.compare(password, user.password))) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  if (!user.verified) {
    res.status(401).json({ error: "User not verified" });
    return;
  }

  // Check if the user's status is active
  if (user.status !== "active") {
    res.status(403).json({ error: "Your account is not active. Please contact support." });
    return;
  }

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "1h" });
  const isProd = process.env.NODE_ENV === "production";
  res.cookie("token", token, {
    httpOnly: true,
    secure: true,
    sameSite: isProd ? "Strict" : "Lax",
    maxAge: 3600000, // 1 hour
  });

  res.json({ message: "Login successful", user, token });
};

// logout user
export const logout: RequestHandler = (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out successfully" });
};
// verify otp
export const verifyOtp = async (req, res) => {
  const { email, otp } = req.body || {};

  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }
  if (!otp) {
    return res.status(400).json({ error: "otp is required" });
  }
  const user = await findUserByEmail(email);

  if (!user) {
    return res.status(400).json({ error: "user not exist" });
  }
  if (user.otp !== otp) {
    return res.status(400).json({ error: "Invalid OTP" });
  }

  if (user.otpExpiresAt && user.otpExpiresAt < new Date()) {
    return res.status(400).json({ error: "OTP expired" });
  }

  const userUpdated = await updateUserByEmail(email, {
    otp: null,
    otpExpiresAt: null,
    verified: true,
  });

  res.status(200).json({ message: "OTP verified successfully" });
};

// request reset password
export const requestPasswordReset = async (req, res) => {
  const { email } = req.body || {};

  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  const user = await findUserByEmail(email);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const otp = generateOTP();
  const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  await updateUserByEmail(email, { otp, otpExpiresAt });
  await sendResetPasswordEmail(email, otp);

  res.status(200).json({ message: "OTP sent to email for password reset" });
};

// reset password
export const resetPassword = async (req, res) => {
  const { email, password } = req.body || {};

  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }
  if (!password) {
    return res.status(400).json({ error: "new password is required" });
  }

  const user = await findUserByEmail(email);

  if (!user) {
    return res.status(400).json({ error: "Invalid User" });
  }

  const hashed = await bcrypt.hash(password, 10);
  // await updateUserPasswordByEmail(email, hashed);
  await updateUserByEmail(email, {
    password: hashed,
    otp: null,
    otpExpiresAt: null,
  });

  res.status(200).json({ message: "Password has been reset successfully" });
};

// resend otp
export const resendotp = async (req, res) => {
  const { email, type } = req.body;
  // console.log(email, type);

  if (!email || !type) {
    return res.status(400).json({ error: "Email and type are required" });
  }

  if (!["register", "resetpassword"].includes(type)) {
    return res.status(400).json({ error: "Invalid type provided" });
  }

  try {
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const otp = generateOTP();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    // 10 minutes
    await updateUserByEmail(email, { otp, otpExpiresAt });
    await updateUserByEmail(email, { otp, otpExpiresAt });

    if (type === "register") {
      await sendOTPEmail(email, otp);
    } else if (type === "resetpassword") {
      await sendResetPasswordEmail(email, otp);
    }

    res.status(200).json({ message: "OTP resent successfully" });
  } catch (err) {
    console.error("Resend OTP error:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
};
