const userModel = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const confiq = require("../confiq/confiq");
const sessionModel = require("../models/session.model");

async function register(req, res) {
  try {
    const { username, email, password } = req.body;

    const isAlreadyRegister = await userModel.findOne({
      $or: [{ username }, { email }],
    });

    if (isAlreadyRegister) {
      return res.status(409).json({
        message: "Username or email already exists",
      });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create({
      username,
      email,
      password: hashPassword,
    });

    const token = jwt.sign(
      { id: user._id },
      confiq.JWT_SECRET,
      { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
      { id: user._id },
      confiq.JWT_SECRET,
      { expiresIn: "15d" }
    );

    // Save session
    await sessionModel.create({
      user: user._id,
      refreshToken,
      userAgent: req.headers["user-agent"],
      ipAddress: req.ip,
      expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    });

    // Save refresh token in cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 15 * 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
      token,
    });

  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
}

async function getme(req, res) {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Token not found",
      });
    }

    const decoded = jwt.verify(token, confiq.JWT_SECRET);

    const user = await userModel.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "User fetched successfully",
      user,
    });

  } catch (err) {
    return res.status(401).json({
      message: "Invalid token",
    });
  }
}

async function refresh(req, res) {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        message: "You are not authorized",
      });
    }


    const session = await sessionModel.findOne({ refreshToken });

    if (!session) {
      return res.status(401).json({
        message: "Session not found",
      });
    }

    
    if (session.expiresAt < new Date()) {
      await sessionModel.deleteOne({ _id: session._id });

      return res.status(401).json({
        message: "Session expired",
      });
    }

    const decoded = jwt.verify(refreshToken, confiq.JWT_SECRET);

    const accessToken = jwt.sign(
      { id: decoded.id },
      confiq.JWT_SECRET,
      { expiresIn: "15m" }
    );

    return res.status(200).json({
      message: "New access token generated",
      token: accessToken,
    });

  } catch (err) {
    return res.status(403).json({
      message: "Invalid refresh token",
    });
  }
}

async function logout(req, res) {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      await sessionModel.deleteOne({ refreshToken });
    }

    res.clearCookie("refreshToken");

    return res.status(200).json({
      message: "Logged out successfully",
    });

  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
}

module.exports = {
  register,
  getme,
  refresh,
  logout,
};