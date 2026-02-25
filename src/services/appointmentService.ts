/* services/appointmentService.ts */
import Appointment                from '../models/Appointment';
import Property                   from '../models/Property';
import { sendNotification }       from '../utils/notifier';
import {
  AppError,
  CreateAppointmentDTO,
  IAppointment,
  IUser,
  NotificationChannel,
  PaginatedResult,
  AppointmentStatus,
} from '../types';

/* ── create (buyer) ── */
export const createAppointment = async (buyerId: string, dto: CreateAppointmentDTO): Promise<IAppointment> => {
  const property = await Property.findById(dto.propertyId);
  if (!property)                          throw new AppError(404, 'Property not found');
  if (property.status !== 'approved')     throw new AppError(400, 'Property is not approved');

  const appt = await Appointment.create({
    buyerId,
    sellerId:    property.sellerId,
    propertyId:  dto.propertyId,
    type:        dto.type,
    status:      AppointmentStatus.Scheduled,
    scheduledAt: new Date(dto.scheduledAt),
  });

  /* ── notify buyer ── */
  await sendNotification(
    buyerId,
    `Your ${dto.type.replace('_', ' ')} for "${property.title}" is scheduled on ${appt.scheduledAt.toISOString()}.`,
    NotificationChannel.Email,
    { id: appt._id.toString(), model: 'Appointment' }
  );
  /* ── notify seller ── */
  await sendNotification(
    property.sellerId.toString(),
    `New appointment request (${dto.type.replace('_', ' ')}) for "${property.title}" by buyer.`,
    NotificationChannel.Email,
    { id: appt._id.toString(), model: 'Appointment' }
  );

  return appt;
};

/* ── update status (seller / admin) ── */
export const updateAppointment = async (id: string, { status }: { status: AppointmentStatus }, user: IUser): Promise<IAppointment> => {
  const appt = await Appointment.findById(id);
  if (!appt) throw new AppError(404, 'Appointment not found');

  if (user.role === 'seller' && appt.sellerId.toString() !== user._id.toString())
    throw new AppError(403, 'Not your appointment');

  appt.status = status;
  await appt.save();

  /* ── notify buyer of change ── */
  await sendNotification(
    appt.buyerId.toString(),
    `Your appointment (${appt.type.replace('_', ' ')}) status changed to "${status}".`,
    NotificationChannel.Sms,
    { id: appt._id.toString(), model: 'Appointment' }
  );

  return appt;
};

/* ── list for buyer ── */
export const listBuyerAppointments = async (buyerId: string): Promise<IAppointment[]> =>
  Appointment.find({ buyerId })
    .populate('propertyId', 'title city')
    .populate('sellerId',   'name email')
    .sort({ createdAt: -1 });

/* ── list for seller ── */
export const listSellerAppointments = async (sellerId: string): Promise<IAppointment[]> =>
  Appointment.find({ sellerId })
    .populate('propertyId', 'title city')
    .populate('buyerId',    'name email')
    .sort({ createdAt: -1 });

/* ── list all (admin, paginated) ── */
interface AdminQuery { status?: string; page?: string | number; limit?: string | number; }

export const listAllAppointments = async (query: AdminQuery = {}): Promise<PaginatedResult<IAppointment>> => {
  const { status, page = 1, limit = 20 } = query;
  const p = Number(page);
  const l = Number(limit);
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;

  const [appointments, total] = await Promise.all([
    Appointment.find(filter)
      .populate('buyerId',    'name email')
      .populate('sellerId',   'name email')
      .populate('propertyId', 'title city')
      .sort({ createdAt: -1 })
      .skip((p - 1) * l)
      .limit(l),
    Appointment.countDocuments(filter),
  ]);
  return { data: appointments, total, page: p, limit: l };
};
