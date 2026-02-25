import { Request, Response } from "express";
import * as appointmentService from "../services/appointmentService";
import { success, apiError, paginated } from "../utils/response";
import { AppError } from "../types";

export const create = async (req: Request, res: Response): Promise<void> => {
  try {
    const appt = await appointmentService.createAppointment(
      req.user!._id.toString(),
      req.body,
    );
    success(res, appt, 201);
  } catch (e) {
    apiError(
      res,
      e instanceof AppError ? e.status : 500,
      (e as Error).message || "Internal error",
    );
  }
};

export const updateStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const appt = await appointmentService.updateAppointment(
      req.params.id as string,
      req.body,
      req.user!,
    );
    success(res, appt);
  } catch (e) {
    apiError(
      res,
      e instanceof AppError ? e.status : 500,
      (e as Error).message || "Internal error",
    );
  }
};

export const listMine = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.user!._id.toString();
    const list =
      req.user!.role === "seller"
        ? await appointmentService.listSellerAppointments(id)
        : await appointmentService.listBuyerAppointments(id);
    success(res, list);
  } catch (e) {
    apiError(
      res,
      e instanceof AppError ? e.status : 500,
      (e as Error).message || "Internal error",
    );
  }
};

export const listAll = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await appointmentService.listAllAppointments(
      req.query as any,
    );
    paginated(res, result);
  } catch (e) {
    apiError(
      res,
      e instanceof AppError ? e.status : 500,
      (e as Error).message || "Internal error",
    );
  }
};
