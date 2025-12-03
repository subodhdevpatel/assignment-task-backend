import { Router } from "express";
import { getUserById, createUser } from "../controllers/userController";

const router = Router();

/**
 * @route   GET /users/:id
 * @desc    Get user by ID with caching
 * @access  Public
 */
router.get("/:id", getUserById);

/**
 * @route   POST /users
 * @desc    Create a new user
 * @access  Public
 */
router.post("/", createUser);

export default router;
