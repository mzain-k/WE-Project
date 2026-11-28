import { Router } from "express";
import {
  getBlocks,
  createBlock,
  deleteBlock,
  getUsers,
  deleteUser,
} from "../controllers/adminController.js";
import {
  protect,
  adminOnly,
} from "../middleware/auth.js";

const router = Router();

router.use(protect, adminOnly);

router.get("/blocks", getBlocks);
router.post("/blocks", createBlock);
router.delete("/blocks/:id", deleteBlock);
router.get("/users", getUsers);
router.delete("/users/:id", deleteUser);

export default router;