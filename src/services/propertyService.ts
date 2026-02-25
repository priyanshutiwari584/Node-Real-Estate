/* services/propertyService.ts */
import Property from '../models/Property';
import {
  AppError,
  CreatePropertyDTO,
  IProperty,
  IUser,
  PaginatedResult,
  PropertyStatus,
} from '../types';
import { Types } from 'mongoose';

/* ── create ── */
export const createProperty = async (sellerId: Types.ObjectId, body: CreatePropertyDTO): Promise<IProperty> =>
  Property.create({ ...body, sellerId, status: PropertyStatus.Pending });

/* ── public search (approved only) ── */
interface SearchQuery {
  city?: string; locality?: string; state?: string;
  configuration?: string;
  minBudget?: string; maxBudget?: string;
  possession?: string;
  page?: string | number; limit?: string | number;
}

export const searchProperties = async (query: SearchQuery): Promise<PaginatedResult<IProperty>> => {
  const { city, locality, state, configuration, minBudget, maxBudget, possession, page = 1, limit = 12 } = query;

  const filter: Record<string, unknown> = { status: PropertyStatus.Approved };

  if (city)          filter.city          = new RegExp(`^${city}$`, 'i');
  if (locality)      filter.locality      = new RegExp(`^${locality}$`, 'i');
  if (state)         filter.state         = new RegExp(`^${state}$`, 'i');
  if (configuration) filter.configuration = new RegExp(`^${configuration}$`, 'i');
  if (minBudget)     filter.budgetMax     = { $gte: Number(minBudget) };
  if (maxBudget)     filter.budgetMin     = { $lte: Number(maxBudget) };
  if (possession)    filter.possessionDate = { $lte: new Date(possession) };

  const p = Number(page);
  const l = Number(limit);

  const [properties, total] = await Promise.all([
    Property.find(filter)
      .populate('sellerId', 'name email')
      .sort({ isPremium: -1, createdAt: -1 })
      .skip((p - 1) * l)
      .limit(l),
    Property.countDocuments(filter),
  ]);

  return { data: properties, total, page: p, limit: l };
};

/* ── get one ── */
export const getProperty = async (id: string, user: IUser | null): Promise<IProperty> => {
  const prop = await Property.findById(id).populate('sellerId', 'name email');
  if (!prop) throw new AppError(404, 'Property not found');

  if (prop.status !== PropertyStatus.Approved) {
    if (!user || (user.role !== 'admin' && prop.sellerId.toString() !== user._id.toString())) {
      throw new AppError(404, 'Property not found');
    }
  }
  return prop;
};

/* ── update (own) ── */
export const updateProperty = async (id: string, sellerId: Types.ObjectId, updates: Partial<CreatePropertyDTO>): Promise<IProperty> => {
  const prop = await Property.findById(id);
  if (!prop)                                            throw new AppError(404, 'Property not found');
  if (prop.sellerId.toString() !== sellerId.toString()) throw new AppError(403, 'Not your property');

  // seller cannot flip status
  const { ...safe } = updates;
  Object.assign(prop, safe);
  return prop.save();
};

/* ── delete ── */
export const deleteProperty = async (id: string, user: IUser): Promise<void> => {
  const prop = await Property.findById(id);
  if (!prop) throw new AppError(404, 'Property not found');

  if (user.role !== 'admin' && prop.sellerId.toString() !== user._id.toString()) {
    throw new AppError(403, 'Not your property');
  }
  await prop.deleteOne();
};

/* ── admin approve / reject ── */
export const approveProperty = async (id: string, status: 'approved' | 'rejected'): Promise<IProperty> => {
  if (!['approved', 'rejected'].includes(status))
    throw new AppError(400, 'Status must be approved or rejected');

  const prop = await Property.findById(id);
  if (!prop) throw new AppError(404, 'Property not found');

  prop.status = status as PropertyStatus;
  return prop.save();
};

/* ── seller: list own ── */
interface SellerListQuery { status?: string; page?: string | number; limit?: string | number; }

export const listSellerProperties = async (sellerId: Types.ObjectId, query: SellerListQuery = {}): Promise<PaginatedResult<IProperty>> => {
  const { status, page = 1, limit = 20 } = query;
  const p = Number(page);
  const l = Number(limit);
  const filter: Record<string, unknown> = { sellerId };
  if (status) filter.status = status;

  const [properties, total] = await Promise.all([
    Property.find(filter).sort({ createdAt: -1 }).skip((p - 1) * l).limit(l),
    Property.countDocuments(filter),
  ]);
  return { data: properties, total, page: p, limit: l };
};
