import mongoose, { Schema } from "mongoose";
import { IAppointment, AppointmentType, AppointmentStatus } from "../types";

const appointmentSchema = new Schema<IAppointment>(
  {
    buyerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    sellerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    propertyId: {
      type: Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: Object.values(AppointmentType),
    },
    status: {
      type: String,
      required: true,
      enum: Object.values(AppointmentStatus),
      default: AppointmentStatus.Scheduled,
    },
    scheduledAt: { type: Date, required: true },
  },
  { timestamps: true },
);

appointmentSchema.index({ buyerId: 1 });
appointmentSchema.index({ sellerId: 1 });
appointmentSchema.index({ propertyId: 1 });

export default mongoose.model<IAppointment>("Appointment", appointmentSchema);
