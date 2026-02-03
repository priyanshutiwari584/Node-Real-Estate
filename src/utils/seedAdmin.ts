/* utils/seedAdmin.ts */
import User            from '../models/User';
import { UserRole }    from '../types';

export const seedAdmin = async (): Promise<void> => {
  const email = process.env.ADMIN_EMAIL || 'admin@realtor.com';
  const exists = await User.findOne({ email });
  if (exists) return;

  await User.create({
    name:     'Platform Admin',
    email,
    password: process.env.ADMIN_PASSWORD || 'Admin@123',
    role:     UserRole.Admin,
    isPaid:   true,
  });

  console.log('[SEED] Default admin created →', email);
};
