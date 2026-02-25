/* controllers/favoriteController.ts */
import { Request, Response } from 'express';
import * as favoriteService  from '../services/favoriteService';
import { success, apiError } from '../utils/response';
import { AppError }          from '../types';

export const add = async (req: Request, res: Response): Promise<void> => {
  try {
    await favoriteService.addFavorite(req.user!._id.toString(), req.params.propertyId as string);
    success(res, { message: 'Added to favourites' }, 201);
  } catch (e) {
    apiError(res, e instanceof AppError ? e.status : 500, (e as Error).message || 'Internal error');
  }
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  try {
    await favoriteService.removeFavorite(req.user!._id.toString(), req.params.propertyId as string);
    success(res, { message: 'Removed from favourites' });
  } catch (e) {
    apiError(res, e instanceof AppError ? e.status : 500, (e as Error).message || 'Internal error');
  }
};

export const list = async (req: Request, res: Response): Promise<void> => {
  try {
    const properties = await favoriteService.getFavorites(req.user!._id.toString());
    success(res, properties);
  } catch (e) {
    apiError(res, e instanceof AppError ? e.status : 500, (e as Error).message || 'Internal error');
  }
};
