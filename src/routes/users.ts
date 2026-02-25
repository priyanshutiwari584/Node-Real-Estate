/* routes/users.ts */
import express from "express";
import Joi from "joi";
import * as ctrl from "../controllers/userController";
import { authenticate, authorise } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { UserRole } from "../types";

const router = express.Router();

const blockSchema = Joi.object({
  isBlocked: Joi.boolean().required(),
});

/** ─────────────────────────────────────────────────────────
 * @swagger
 * tags:
 *   name: Users
 *   description: User management (admin) & seller payment
 *
 * /users:
 *   get:
 *     tags: [Users]
 *     summary: List all users (Admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema: { type: string, enum: [buyer, seller, admin] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: Paginated user list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/UserResponse'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total: { type: integer }
 *                     page:  { type: integer }
 *                     limit: { type: integer }
 *                     pages: { type: integer }
 *       403:
 *         description: Forbidden
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *
 * /users/{id}:
 *   get:
 *     tags: [Users]
 *     summary: Get a single user by ID (Admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: User object
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserResponse'
 *       404:
 *         description: Not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *
 * /users/{id}/block:
 *   patch:
 *     tags: [Users]
 *     summary: Block or unblock a seller (Admin only)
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
 *               isBlocked: { type: boolean, example: true }
 *     responses:
 *       200:
 *         description: Updated seller
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserResponse'
 *
 * /users/seller/pay:
 *   post:
 *     tags: [Users]
 *     summary: Pay seller registration fee (Seller only – mocked)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Payment success
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaymentMock'
 *       400:
 *         description: Already paid or not a seller
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 */

router.get("/", authenticate, authorise(UserRole.Admin), ctrl.listUsers);
router.get("/:id", authenticate, authorise(UserRole.Admin), ctrl.getUser);
router.patch(
  "/:id/block",
  authenticate,
  authorise(UserRole.Admin),
  validate(blockSchema),
  ctrl.updateSellerStatus,
);
router.post(
  "/seller/pay",
  authenticate,
  authorise(UserRole.Seller),
  ctrl.payRegistrationFee,
);

export default router;
