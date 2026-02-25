import { v4 } from "uuid";
import User from "../models/User";
import {
  AppError,
  BlockSellerDTO,
  IUser,
  PaginatedResult,
  UserRole,
} from "../types";

interface ListQuery {
  role?: string;
  page?: string | number;
  limit?: string | number;
}

export async function listUsers(
  query: ListQuery = {},
): Promise<PaginatedResult<IUser>> {
  const { role, page = 1, limit = 20 } = query;
  const pageNum = Number(page);
  const limitNum = Number(limit);
  const filter: Record<string, unknown> = {};
  if (role) filter.role = role;

  const usersQuery = User.find(filter)
    .select("-password")
    .skip((pageNum - 1) * limitNum)
    .limit(limitNum)
    .sort({ createdAt: -1 });

  const totalUsers = User.countDocuments(filter);

  const [users, total] = await Promise.all([usersQuery, totalUsers]);

  return { data: users, total, page: pageNum, limit: limitNum };
}

export async function getUser(id: string): Promise<IUser> {
  const user = await User.findById(id).select("-password");
  if (!user) throw new AppError(404, "User not found");
  return user;
}

/* ── block / unblock seller (admin) ── */
export async function updateSellerStatus(
  id: string,
  { isBlocked }: BlockSellerDTO,
): Promise<IUser> {
  const user = await User.findById(id);

  if (!user) throw new AppError(404, "User not found");

  if (user.role !== UserRole.Seller)
    throw new AppError(400, "Target user is not a seller");

  user.isBlocked = isBlocked;
  await user.save({ validateBeforeSave: false });
  return user;
}

/* ── mocked registration-fee payment ── */
export async function payRegistrationFee(userId: string) {
  const user = await User.findById(userId);

  if (!user) throw new AppError(404, "User not found");

  if (user.role !== UserRole.Seller)
    throw new AppError(400, "Only sellers can pay registration fee");

  if (user.isPaid) throw new AppError(400, "Registration fee already paid");

  user.isPaid = true;
  await user.save({ validateBeforeSave: false });

  return {
    success: true,
    message: "Registration fee paid successfully (mocked)",
    txnId: v4(),
    user,
  };
}
