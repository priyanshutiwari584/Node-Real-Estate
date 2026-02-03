/* app.ts – Express application entry-point */
import 'dotenv/config';                                  // must be first

import express, { Request, Response, NextFunction } from 'express';
import helmet                                        from 'helmet';
import cors                                          from 'cors';
import morgan                                        from 'morgan';
import swaggerUi                                     from 'swagger-ui-express';

import swaggerSpec       from './config/swagger';
import connectDB         from './config/db';
import { seedAdmin }     from './utils/seedAdmin';
import { apiError }      from './utils/response';

import authRoutes         from './routes/auth';
import userRoutes         from './routes/users';
import propertyRoutes     from './routes/properties';
import appointmentRoutes  from './routes/appointments';
import favoriteRoutes     from './routes/favorites';
import notifRoutes        from './routes/notifications';

/* ──────────────────────────────────── */
const app  = express();
const PORT = process.env.PORT || 3000;

/* ── global middleware ── */
app.use(helmet());
app.use(cors());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json());

/* ── Swagger UI ── */
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  swaggerUrl:     '/api/docs',
  customSiteTitle: 'Realtor API Docs',
}));
app.get('/api/docs.json', (_req: Request, res: Response) => res.json(swaggerSpec));

/* ── API routes ── */
app.use('/api/auth',          authRoutes);
app.use('/api/users',         userRoutes);
app.use('/api/properties',    propertyRoutes);
app.use('/api/appointments',  appointmentRoutes);
app.use('/api/favorites',     favoriteRoutes);
app.use('/api/notifications', notifRoutes);

/* ── 404 catch-all ── */
app.use((_req: Request, res: Response) => {
  apiError(res, 404, 'Route not found');
});

/* ── global error handler (must keep 4 params for Express to recognise it) ── */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[ERR]', err);
  const status = 'status' in err ? (err as { status: number }).status : 500;
  apiError(res, status, err.message || 'Internal server error');
});

/* ── bootstrap ── */
(async () => {
  await connectDB();
  await seedAdmin();

  app.listen(PORT, () => {
    console.log(`\n✦ Realtor API listening on http://localhost:${PORT}`);
    console.log(`  Swagger docs → http://localhost:${PORT}/api/docs\n`);
  });
})();

export default app;
