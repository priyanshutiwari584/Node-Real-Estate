/* controllers/notificationController.ts */
import { Request, Response } from 'express';
import Notification          from '../models/Notification';
import { success, apiError } from '../utils/response';

export const list = async (req: Request, res: Response): Promise<void> => {
  try {
    const notifications = await Notification.find({ userId: req.user!._id })
      .sort({ createdAt: -1 })
      .limit(50);
    success(res, notifications);
  } catch (e) {
    apiError(res, 500, (e as Error).message || 'Internal error');
  }
};

export const markRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const notif = await Notification.findOne({ _id: req.params.id, userId: req.user!._id });
    if (!notif) {
      apiError(res, 404, 'Notification not found');
      return;
    }
    notif.read = true;
    await notif.save();
    success(res, notif);
  } catch (e) {
    apiError(res, 500, (e as Error).message || 'Internal error');
  }
};
