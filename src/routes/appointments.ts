import express from "express";
import Joi from "joi";
import * as ctrl from "../controllers/appointmentController";
import { authenticate, authorise } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { UserRole } from "../types";

const router = express.Router();

const createSchema = Joi.object({
  propertyId: Joi.string().required(),
  type: Joi.string().valid("video_call", "site_visit").required(),
  scheduledAt: Joi.string().isoDate().required(),
});

const statusSchema = Joi.object({
  status: Joi.string().valid("scheduled", "completed", "cancelled").required(),
});

/** ─────────────────────────────────────────────────────────
 * @swagger
 * tags:
 *   name: Appointments
 *   description: Schedule and manage video calls & site visits
 *
 * /appointments:
 *   post:
 *     tags: [Appointments]
 *     summary: Book an appointment for a property (Buyer only)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AppointmentCreate'
 *     responses:
 *       201:
 *         description: Appointment created; notifications sent
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AppointmentResponse'
 *       404:
 *         description: Property not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *
 *   get:
 *     tags: [Appointments]
 *     summary: List my appointments (Buyer → own; Seller → received)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Array of appointments
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/AppointmentResponse'
 *
 * /appointments/admin:
 *   get:
 *     tags: [Appointments]
 *     summary: List all appointments (Admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [scheduled, completed, cancelled] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: Paginated appointments
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *
 * /appointments/{id}:
 *   patch:
 *     tags: [Appointments]
 *     summary: Update appointment status (Seller or Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status: { type: string, enum: [scheduled, completed, cancelled] }
 *     responses:
 *       200:
 *         description: Updated appointment; notification sent to buyer
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AppointmentResponse'
 */

router.post(
  "/",
  authenticate,
  authorise(UserRole.Buyer),
  validate(createSchema),
  ctrl.create,
);
router.get(
  "/",
  authenticate,
  authorise(UserRole.Buyer, UserRole.Seller),
  ctrl.listMine,
);
router.get("/admin", authenticate, authorise(UserRole.Admin), ctrl.listAll);
router.patch(
  "/:id",
  authenticate,
  authorise(UserRole.Seller, UserRole.Admin),
  validate(statusSchema),
  ctrl.updateStatus,
);

export default router;
