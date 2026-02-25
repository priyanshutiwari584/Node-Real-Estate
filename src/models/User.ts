import mongoose, { Schema } from "mongoose";
import { IUser, UserRole } from "../types";
import bcrypt from "bcrypt";

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 6 },
    role: {
      type: String,
      required: true,
      enum: Object.values(UserRole),
      default: UserRole.Buyer,
    },
    isPaid: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false },
    googleLoginId: { type: String, default: null },
  },
  { timestamps: true },
);

const SALT_ROUNDS = 10;

userSchema.pre<IUser>("save", async function hashPwd() {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

userSchema.methods.comparePassword = async function comparePassword(
  this: IUser,
  candidate: string,
): Promise<boolean> {
  return bcrypt.compare(candidate, this.password);
};

userSchema.set("toJSON", {
  transform(_doc, ret: any) {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model<IUser>("User", userSchema);
