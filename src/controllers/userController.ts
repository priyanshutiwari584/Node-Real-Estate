import { Request, Response } from "express";
import * as userService from "../services/userService";
import { success, internalServerError, paginated } from "../utils/response";
import { AppError } from "../types";

export async function listUsers(req: Request, res: Response): Promise<void> {
  try {
    const result = await userService.listUsers(req.query as any);
    paginated(res, result);
  } catch (e) {
    internalServerError(
      res,
      e instanceof AppError ? e.status : 500,
      (e as Error).message || "Internal error",
    );
  }
}

export async function getUser(req: Request, res: Response): Promise<void> {
  try {
    const user = await userService.getUser(req.params.id as string);
    success(res, user, "User fetched successfully");
  } catch (e) {
    internalServerError(
      res,
      e instanceof AppError ? e.status : 500,
      (e as Error).message || "Internal error",
    );
  }
}

export async function updateSellerStatus(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const user = await userService.updateSellerStatus(
      req.params.id as string,
      req.body,
    );
    success(res, user, "User updated successfully");
  } catch (e) {
    internalServerError(
      res,
      e instanceof AppError ? e.status : 500,
      (e as Error).message || "Internal error",
    );
  }
}

export async function payRegistrationFee(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const result = await userService.payRegistrationFee(
      req.user!._id.toString(),
    );
    success(res, result, "Registration fee paid successfully");
  } catch (e) {
    internalServerError(
      res,
      e instanceof AppError ? e.status : 500,
      (e as Error).message || "Internal error",
    );
  }
}
