import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User";
import { apiError } from "../utils/response";
import { UserRole } from "../types";

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    apiError(res, 401, "Missing or malformed Authorization header");
    return;
  }

  const token = header.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET!) as {
      id: string;
    };
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      apiError(res, 401, "User no longer exists");
      return;
    }
    if (user.isBlocked) {
      apiError(res, 403, "Account has been blocked");
      return;
    }

    req.user = user;
    next();
  } catch {
    apiError(res, 401, "Invalid or expired token");
  }
};

/* ── role guard – always used AFTER authenticate ── */
export const authorise =
  (...roles: UserRole[]) =>
  (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      apiError(res, 403, `Access denied. Allowed roles: ${roles.join(", ")}`);
      return;
    }
    next();
  };
