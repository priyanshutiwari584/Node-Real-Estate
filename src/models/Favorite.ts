import mongoose, { Schema } from 'mongoose';
import { IFavorite }        from '../types';

const favoriteSchema = new Schema<IFavorite>(
  {
    buyerId:    { type: Schema.Types.ObjectId, ref: 'User',required: true, unique: true },
    properties: [{ type: Schema.Types.ObjectId, ref: 'Property' }],
  },
  { timestamps: true }
);

// favoriteSchema.index({ buyerId: 1 }, { unique: true });

export default mongoose.model<IFavorite>('Favorite', favoriteSchema);
