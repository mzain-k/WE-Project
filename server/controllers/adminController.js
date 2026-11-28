import mongoose from "mongoose";
import User from "../models/User.js";
import Match from "../models/Match.js";
import SlotBlock from "../models/SlotBlock.js";
import { MAIN_POSITIONS } from "../config/turf.js";
import {
  getToday,
  isValidDateString,
  isDateInWindow,
  getSlotHours,
  isSlotPast,
} from "../utils/dateTime.js";

const getBlocks = async (req, res) => {
  try {
    const blocks = await SlotBlock.find({
      date: {
        $gte: getToday(),
      },
    }).sort({
      date: 1,
      slotStart: 1,
    });

    res.json({
      blocks,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server error",
    });
  }
};

const createBlock = async (req, res) => {
  try {
    const {
      date,
      slotStart,
      reason,
    } = req.body;
    const slot = Number(slotStart);

    if (!isValidDateString(date) || !isDateInWindow(date)) {
      return res.status(400).json({
        message: "Invalid date",
      });
    }

    if (!getSlotHours().includes(slot) || isSlotPast(date, slot)) {
      return res.status(400).json({
        message: "Invalid slot",
      });
    }

    const booked = await Match.findOne({
      date,
      slotStart: slot,
      isActive: true,
    });

    if (booked) {
      return res.status(409).json({
        message: "A match is booked in this slot. Cancel it first.",
      });
    }

    const block = await SlotBlock.create({
      date,
      slotStart: slot,
      reason: String(reason || "").trim().slice(0, 100),
      createdBy: req.user._id,
    });

    res.status(201).json({
      block,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: "This slot is already blocked",
      });
    }

    console.error(err);
    res.status(500).json({
      message: "Server error",
    });
  }
};

const deleteBlock = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        message: "Block not found",
      });
    }

    const block = await SlotBlock.findByIdAndDelete(id);

    if (!block) {
      return res.status(404).json({
        message: "Block not found",
      });
    }

    res.json({
      message: "Slot unblocked",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server error",
    });
  }
};

const getUsers = async (req, res) => {
  try {
    const { search } = req.query;
    const filter = {};

    if (search) {
      const safe = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        {
          name: new RegExp(safe, "i"),
        },
        {
          cmsId: new RegExp(safe, "i"),
        },
      ];
    }

    const users = await User.find(filter)
      .sort({
        createdAt: -1,
      })
      .limit(100)
      .select("-password");

    res.json({
      users,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server error",
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const target = await User.findById(id);

    if (!target) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (target.role === "admin") {
      return res.status(400).json({
        message: "Admin accounts cannot be removed",
      });
    }

    await Match.updateMany(
      {
        createdBy: target._id,
        isActive: true,
        date: {
          $gte: getToday(),
        },
      },
      {
        isActive: false,
        status: "cancelled",
      },
    );

    const joined = await Match.find({
      isActive: true,
      "players.user": target._id,
    });

    for (const match of joined) {
      match.players = match.players.filter((player) => {
        return String(player.user) !== String(target._id);
      });

      const mainCount = match.players.filter((player) => {
        return !player.isReserve;
      }).length;

      if (match.status === "full" && mainCount < MAIN_POSITIONS.length * 2) {
        match.status = "open";
      }

      await match.save();
    }

    await target.deleteOne();

    res.json({
      message: "User removed",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server error",
    });
  }
};

export {
  getBlocks,
  createBlock,
  deleteBlock,
  getUsers,
  deleteUser,
};