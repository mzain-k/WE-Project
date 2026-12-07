import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { isValidCmsId } from "../utils/validators.js";

const signToken = (id) => {
  return jwt.sign(
    {
      id,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    },
  );
};

const userPayload = (user) => {
  return {
    _id: user._id,
    name: user.name,
    cmsId: user.cmsId,
    batch: user.batch,
    program: user.program,
    role: user.role,
  };
};

const signup = async (req, res) => {
  try {
    const {
      name,
      cmsId,
      batch,
      program,
      password,
    } = req.body;

    if (!name || !cmsId || !batch || !program || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (!isValidCmsId(cmsId)) {
      return res.status(400).json({
        message: "CMS ID must be exactly 6 digits",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const exists = await User.findOne({
      cmsId,
    });

    if (exists) {
      return res.status(409).json({
        message: "This CMS ID is already registered",
      });
    }

    const user = await User.create({
      name,
      cmsId,
      batch,
      program,
      password,
    });

    res.status(201).json({
      token: signToken(user._id),
      user: userPayload(user),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server error",
    });
  }
};

const login = async (req, res) => {
  try {
    const {
      cmsId,
      password,
    } = req.body;

    if (!cmsId || !password) {
      return res.status(400).json({
        message: "CMS ID and password are required",
      });
    }

    const user = await User.findOne({
      cmsId,
    }).select("+password");

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        message: "Invalid CMS ID or password",
      });
    }

    res.json({
      token: signToken(user._id),
      user: userPayload(user),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server error",
    });
  }
};

const getMe = (req, res) => {
  res.json({
    user: userPayload(req.user),
  });
};

const updateMe = async (req, res) => {
  try {
    const {
      name,
      batch,
      program,
    } = req.body;

    if (!name || !String(name).trim() || !batch || !program) {
      return res.status(400).json({
        message: "Name, batch and program are required",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        name: String(name).trim(),
        batch,
        program,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    res.json({
      user: userPayload(user),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server error",
    });
  }
};

export {
  signup,
  login,
  getMe,
  updateMe,
};