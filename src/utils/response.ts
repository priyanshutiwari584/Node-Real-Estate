import { Response } from "express";

export const success = <T>(
  res: Response,
  data: T,
  message: string,
  statusCode = 200,
): void => {
  res.status(statusCode).json({
    success: true,
    data,
    message,
  });
};

export const created = <T>(
  res: Response,
  data: T | null,
  message: string,
  statusCode = 201,
): void => {
  res.status(statusCode).json({
    success: true,
    data: data || null,
    message,
  });
};

export const badRequest = <T>(
  res: Response,
  message: string,
  statusCode = 400,
): void => {
  res.status(statusCode).json({
    success: false,
    message,
  });
};

export const notFound = (
  res: Response,
  message: string,
  statusCode = 404,
): void => {
  res.status(statusCode).json({
    success: false,
    message,
  });
};

export const unauthorized = (
  res: Response,
  message: string,
  statusCode = 401,
): void => {
  res.status(statusCode).json({
    success: false,
    message,
  });
};

export const forbidden = (
  res: Response,
  message: string,
  statusCode = 403,
): void => {
  res.status(statusCode).json({
    success: false,
    message,
  });
};

export const conflict = (
  res: Response,
  message: string,
  statusCode = 409,
): void => {
  res.status(statusCode).json({
    success: false,
    message,
  });
};

export const internalServerError = (
  res: Response,
  statusCode = 500,
  message: string,
): void => {
  res.status(statusCode).json({
    success: false,
    message,
  });
};

export const paginated = (
  res: Response,
  {
    data,
    total,
    page,
    limit,
  }: { data: unknown; total: number; page: number; limit: number },
): void => {
  res.status(200).json({
    success: true,
    data,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  });
};

export const apiError = (
  res: Response,
  statusCode: number,
  message: string,
): void => {
  res.status(statusCode).json({
    success: false,
    message,
  });
};
