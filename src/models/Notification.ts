import mongoose, { Schema }                    from 'mongoose';
import { INotification, NotificationChannel } from '../types';

const notificationSchema = new Schema<INotification>(
  {
    userId:        { type: Schema.Types.ObjectId, ref: 'User', required: true },
    message:        { type: String,  required: true },
    type:           { type: String,  required: true, enum: Object.values(NotificationChannel), default: NotificationChannel.Email },
    referenceId:    { type: String,  default: null },
    referenceModel: { type: String,  default: null },
    read:           { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ userId: 1, read: 1 });

export default mongoose.model<INotification>('Notification', notificationSchema);
