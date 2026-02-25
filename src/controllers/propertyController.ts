/* controllers/propertyController.ts */
import { Request, Response }          from 'express';
import * as propertyService           from '../services/propertyService';
import { success, apiError, paginated } from '../utils/response';
import { AppError }                   from '../types';

/* PUBLIC */
export const search = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await propertyService.searchProperties(req.query as any);
    paginated(res, result);
  } catch (e) {
    apiError(res, e instanceof AppError ? e.status : 500, (e as Error).message || 'Internal error');
  }
};

export const getOne = async (req: Request, res: Response): Promise<void> => {
  try {
    const prop = await propertyService.getProperty(req.params.id, req.user || null);
    success(res, prop);
  } catch (e) {
    apiError(res, e instanceof AppError ? e.status : 500, (e as Error).message || 'Internal error');
  }
};

/* SELLER */
export const create = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user!.isPaid) {
      apiError(res, 402, 'Registration fee not paid. Complete payment first.');
      return;
    }
    const prop = await propertyService.createProperty(req.user!._id, req.body);
    success(res, prop, 201);
  } catch (e) {
    apiError(res, e instanceof AppError ? e.status : 500, (e as Error).message || 'Internal error');
  }
};

export const update = async (req: Request, res: Response): Promise<void> => {
  try {
    const prop = await propertyService.updateProperty(req.params.id, req.user!._id, req.body);
    success(res, prop);
  } catch (e) {
    apiError(res, e instanceof AppError ? e.status : 500, (e as Error).message || 'Internal error');
  }
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  try {
    await propertyService.deleteProperty(req.params.id, req.user!);
    success(res, { message: 'Property deleted' });
  } catch (e) {
    apiError(res, e instanceof AppError ? e.status : 500, (e as Error).message || 'Internal error');
  }
};

export const listOwn = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await propertyService.listSellerProperties(req.user!._id, req.query as any);
    paginated(res, result);
  } catch (e) {
    apiError(res, e instanceof AppError ? e.status : 500, (e as Error).message || 'Internal error');
  }
};

/* ADMIN */
export const approve = async (req: Request, res: Response): Promise<void> => {
  try {
    const prop = await propertyService.approveProperty(req.params.id, req.body.status);
    success(res, prop);
  } catch (e) {
    apiError(res, e instanceof AppError ? e.status : 500, (e as Error).message || 'Internal error');
  }
};
