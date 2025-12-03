import { Request, Response } from "express";
import { LRUCache } from "../cache";
import { UserService } from "../userService";
import { User } from "../types";

const userCache = new LRUCache<User>(100, 60); // 100 items, 60 seconds TTL
const userService = new UserService();

/**
 * Get user by ID with caching
 */
export const getUserById = async (
  req: Request,
  res: Response
): Promise<void> => {
  const startTime = Date.now();

  try {
    const userId = parseInt(req.params.id, 10);

    if (isNaN(userId) || userId <= 0) {
      res.status(400).json({
        error: "Invalid user ID",
        message: "User ID must be a positive integer",
      });
      return;
    }

    const cacheKey = `user:${userId}`;

    const cachedUser = userCache.get(cacheKey);
    if (cachedUser) {
      const responseTime = Date.now() - startTime;
      userCache.recordResponseTime(responseTime);

      console.log(
        `[Cache HIT] User ${userId} retrieved from cache in ${responseTime}ms`
      );
      res.json({
        data: cachedUser,
        cached: true,
        responseTime: `${responseTime}ms`,
      });
      return;
    }

    console.log(`[Cache MISS] Fetching user ${userId} from database`);

    try {
      const user = await userService.getUser(userId);

      userCache.set(cacheKey, user);

      const responseTime = Date.now() - startTime;
      userCache.recordResponseTime(responseTime);

      console.log(`[Database] User ${userId} fetched in ${responseTime}ms`);
      res.json({
        data: user,
        cached: false,
        responseTime: `${responseTime}ms`,
      });
    } catch (error) {
      res.status(404).json({
        error: "User not found",
        message: `User with ID ${userId} does not exist`,
      });
    }
  } catch (error) {
    console.error("[Error]", error);
    res.status(500).json({
      error: "Internal server error",
      message: "An unexpected error occurred",
    });
  }
};

/**
 * Create a new user
 */
export const createUser = (req: Request, res: Response): void => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      res.status(400).json({
        error: "Validation error",
        message: "Name and email are required",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({
        error: "Validation error",
        message: "Invalid email format",
      });
      return;
    }

    const newUser = userService.createUser(name, email);

    const cacheKey = `user:${newUser.id}`;
    userCache.set(cacheKey, newUser);

    console.log(`[User Created] New user ${newUser.id} created and cached`);
    res.status(201).json({
      message: "User created successfully",
      data: newUser,
    });
  } catch (error) {
    console.error("[Error]", error);
    res.status(500).json({
      error: "Internal server error",
      message: "An unexpected error occurred",
    });
  }
};

export { userCache };
