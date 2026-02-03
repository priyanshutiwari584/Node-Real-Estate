/* utils/notifier.ts */
import Notification                          from '../models/Notification';
import { NotificationChannel, NotificationRef } from '../types';

/**
 * Creates a Notification document and logs a mock delivery.
 */
export const sendNotification = async (
  userId:  string,
  message:  string,
  channel:  NotificationChannel = NotificationChannel.Email,
  ref:      NotificationRef     = { id: '', model: '' }
): Promise<void> => {
  const doc = await Notification.create({
    userId,
    message,
    type:           channel,
    referenceId:    ref.id   || null,
    referenceModel: ref.model || null,
  });

  console.log(
    `[NOTIFY][${channel.toUpperCase()}] → user=${userId} | msg="${message}" | docId=${doc._id}`
  );
};
