import mongoose, { Schema }            from 'mongoose';
import { IProperty, PropertyStatus }   from '../types';

const propertySchema = new Schema<IProperty>(
  {
    sellerId:           { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title:              { type: String,  required: true,  trim: true },
    price:              { type: Number,  required: true,  min: 0 },
    configuration:      { type: String,  required: true },
    city:               { type: String,  required: true,  trim: true },
    locality:           { type: String,  required: true,  trim: true },
    state:              { type: String,  required: true,  trim: true },
    budgetMin:          { type: Number,  default: 0 },
    budgetMax:          { type: Number,  default: 0 },
    possessionDate:     { type: Date,    default: null },
    amenities:          { type: [String], default: [] },
    sampleFlatVideoUrl: { type: String,  default: null },
    localityVideoUrl:   { type: String,  default: null },
    isPremium:          { type: Boolean, default: false },
    status:             { type: String,  enum: Object.values(PropertyStatus), default: PropertyStatus.Pending },
    lat:                { type: Number,  default: null },
    lng:                { type: Number,  default: null },
  },
  { timestamps: true }
);

propertySchema.index({ city: 1, locality: 1, state: 1 });
propertySchema.index({ status: 1, isPremium: -1 });
propertySchema.index({ budgetMin: 1, budgetMax: 1 });
propertySchema.index({ sellerId: 1 });

export default mongoose.model<IProperty>('Property', propertySchema);
