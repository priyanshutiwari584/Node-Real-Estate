import { Document, Types } from 'mongoose';

export enum UserRole {
  Buyer  = 'buyer',
  Seller = 'seller',
  Admin  = 'admin',
}

export enum PropertyStatus {
  Pending  = 'pending',
  Approved = 'approved',
  Rejected = 'rejected',
}

export enum AppointmentType {
  VideoCall = 'video_call',
  SiteVisit = 'site_visit',
}

export enum AppointmentStatus {
  Scheduled  = 'scheduled',
  Completed  = 'completed',
  Cancelled  = 'cancelled',
}

export enum NotificationChannel {
  Email    = 'email',
  Sms      = 'sms',
  Whatsapp = 'whatsapp',
}


export interface IUser extends Document {
  name:      string;
  email:     string;
  password:  string;
  role:      UserRole;
  isPaid:    boolean;
  isBlocked: boolean;
  comparePassword(candidate: string): boolean;
}

export interface IProperty extends Document {
  sellerId:           Types.ObjectId;
  title:              string;
  price:              number;
  configuration:      string;
  city:               string;
  locality:           string;
  state:              string;
  budgetMin:          number;
  budgetMax:          number;
  possessionDate:     Date | null;
  amenities:          string[];
  sampleFlatVideoUrl: string | null;
  localityVideoUrl:   string | null;
  isPremium:          boolean;
  status:             PropertyStatus;
  lat:                number | null;
  lng:                number | null;
}

export interface IAppointment extends Document {
  buyerId:     Types.ObjectId;
  sellerId:    Types.ObjectId;
  propertyId:  Types.ObjectId;
  type:        AppointmentType;
  status:      AppointmentStatus;
  scheduledAt: Date;
}

export interface IFavorite extends Document {
  buyerId:    Types.ObjectId;
  properties: Types.ObjectId[];
}

export interface INotification extends Document {
  userId:        Types.ObjectId;
  message:        string;
  type:           NotificationChannel;
  referenceId:    string | null;
  referenceModel: string | null;
  read:           boolean;
}


export interface RegisterDTO {
  name:     string;
  email:    string;
  password: string;
  role:     'buyer' | 'seller';
}

export interface LoginDTO {
  email:    string;
  password: string;
}

export interface GoogleLoginDTO {
  name:  string;
  email: string;
}

export interface CreatePropertyDTO {
  title:              string;
  price:              number;
  configuration:      string;
  city:               string;
  locality:           string;
  state:              string;
  budgetMin?:         number;
  budgetMax?:         number;
  possessionDate?:    string | null;
  amenities?:         string[];
  sampleFlatVideoUrl?: string | null;
  localityVideoUrl?:   string | null;
  isPremium?:         boolean;
  lat?:               number | null;
  lng?:               number | null;
}

export interface UpdatePropertyDTO extends Partial<CreatePropertyDTO> {}

export interface CreateAppointmentDTO {
  propertyId:  string;
  type:        AppointmentType;
  scheduledAt: string;
}

export interface UpdateAppointmentDTO {
  status: AppointmentStatus;
}

export interface BlockSellerDTO {
  isBlocked: boolean;
}

export interface ApprovePropertyDTO {
  status: 'approved' | 'rejected';
}

export interface NotificationRef {
  id:    string;
  model: string;
}

// ─── paginated result shape ─────────────────────────────────
export interface PaginatedResult<T> {
  data:  T[];
  total: number;
  page:  number;
  limit: number;
}

// ─── augment Express Request so req.user is typed ──────────
declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}

// ─── custom error class thrown by services ─────────────────
export class AppError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status  = status;
    this.name    = 'AppError';
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
