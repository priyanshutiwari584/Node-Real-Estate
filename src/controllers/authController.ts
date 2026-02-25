/* controllers/authController.ts */
import { Request, Response } from "express";
import * as authService from "../services/authService";
import { success, internalServerError, created } from "../utils/response";
import { AppError } from "../types";

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const result = await authService.register(req.body);
    created(res, result, "User registered successfully");
  } catch (e) {
    internalServerError(
      res,
      e instanceof AppError ? e.status : 500,
      (e as Error).message || "Internal error",
    );
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const result = await authService.login(req.body);
    success(res, result, "User logged in successfully");
  } catch (e) {
    internalServerError(
      res,
      e instanceof AppError ? e.status : 500,
      (e as Error).message || "Internal error",
    );
  }
}

export async function googleLogin(req: Request, res: Response): Promise<void> {
  try {
    const result = await authService.googleLogin(req.body);
    success(res, result, "Google login successful");
  } catch (e) {
    internalServerError(
      res,
      e instanceof AppError ? e.status : 500,
      (e as Error).message || "Internal error",
    );
  }
}

export async function me(req: Request, res: Response): Promise<void> {
  success(res, req.user, "User fetched successfully");
}
