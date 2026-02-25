import jwt from "jsonwebtoken";
import { v4 } from "uuid";
import User from "../models/User";
import {
  AppError,
  RegisterDTO,
  LoginDTO,
  GoogleLoginDTO,
  IUser,
  UserRole,
} from "../types";

interface payload {
  id: string;
  role: string;
  email: string;
}

function generateTokens(user: IUser) {
  const payload = {
    id: user._id.toString(),
    role: user.role,
    email: user.email,
  };

  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  return { accessToken, refreshToken };
}

export function generateRefreshToken(payload: payload) {
  return jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET!, {
    expiresIn: process.env.REFRESH_TOKEN_TIME || "7d",
  } as jwt.SignOptions);
}

export function generateAccessToken(payload: payload) {
  return jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET!, {
    expiresIn: process.env.ACCESS_TOKEN_TIME || "15m",
  } as jwt.SignOptions);
}

export async function register({ name, email, password, role }: RegisterDTO) {
  const exists = await User.findOne({ email });
  if (exists) throw new AppError(409, "Email already registered");

  const user = await User.create({ name, email, password, role });
  return { ...generateTokens(user), user };
}

export async function login({ email, password }: LoginDTO) {
  const user = await User.findOne({ email });
  if (!user || !user.comparePassword(password))
    throw new AppError(401, "Invalid email or password");
  if (user.isBlocked) throw new AppError(403, "Account blocked");

  return { ...generateTokens(user), user };
}

/* ── mocked Google OAuth ── */
export async function googleLogin({ name, email }: GoogleLoginDTO) {
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      name,
      email,
      password: v4(), // random, unusable
      role: UserRole.Buyer,
      googleLoginId: `google_mock_${v4().slice(0, 8)}`,
    });
  }
  return { ...generateTokens(user), user };
}
