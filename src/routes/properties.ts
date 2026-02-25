import express from "express";
import Joi from "joi";
import * as ctrl from "../controllers/propertyController";
import { authenticate, authorise } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { UserRole } from "../types";

const router = express.Router();

const createSchema = Joi.object({
  title: Joi.string().trim().required(),
  price: Joi.number().positive().required(),
  configuration: Joi.string().required(),
  city: Joi.string().trim().required(),
  locality: Joi.string().trim().required(),
  state: Joi.string().trim().required(),
  budgetMin: Joi.number().default(0),
  budgetMax: Joi.number().default(0),
  possessionDate: Joi.string().isoDate().allow(null).default(null),
  amenities: Joi.array().items(Joi.string()).default([]),
  sampleFlatVideoUrl: Joi.string().uri().allow(null, "").default(null),
  localityVideoUrl: Joi.string().uri().allow(null, "").default(null),
  isPremium: Joi.boolean().default(false),
  lat: Joi.number().allow(null).default(null),
  lng: Joi.number().allow(null).default(null),
});

const updateSchema = createSchema.fork(
  ["title", "price", "configuration", "city", "locality", "state"],
  (s) => s.optional(),
);

const approveSchema = Joi.object({
  status: Joi.string().valid("approved", "rejected").required(),
});

/** ─────────────────────────────────────────────────────────
 * @swagger
 * tags:
 *   name: Properties
 *   description: Property listings – public search + seller/admin management
 *
 * /properties:
 *   get:
 *     tags: [Properties]
 *     summary: Search & filter approved properties (public – no auth required)
 *     parameters:
 *       - in: query
 *         name: city
 *         schema: { type: string }
 *       - in: query
 *         name: locality
 *         schema: { type: string }
 *       - in: query
 *         name: state
 *         schema: { type: string }
 *       - in: query
 *         name: configuration
 *         schema: { type: string, example: "3BHK" }
 *       - in: query
 *         name: minBudget
 *         schema: { type: number }
 *       - in: query
 *         name: maxBudget
 *         schema: { type: number }
 *       - in: query
 *         name: possession
 *         description: Possession on or before this date (ISO 8601)
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 12 }
 *     responses:
 *       200:
 *         description: Paginated approved property list (premium first)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/PropertyResponse'
 *                 pagination:
 *                   type: object
 *
 *   post:
 *     tags: [Properties]
 *     summary: Create a new property listing (Seller only – must be paid)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PropertyCreate'
 *     responses:
 *       201:
 *         description: Property created (status = pending)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PropertyResponse'
 *       402:
 *         description: Registration fee not paid
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *
 * /properties/seller:
 *   get:
 *     tags: [Properties]
 *     summary: List the authenticated seller's own properties
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [pending, approved, rejected] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: Paginated seller properties
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *
 * /properties/{id}:
 *   get:
 *     tags: [Properties]
 *     summary: Get a single property by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Property detail
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PropertyResponse'
 *       404:
 *         description: Not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *
 *   put:
 *     tags: [Properties]
 *     summary: Update own property (Seller only)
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
 *             $ref: '#/components/schemas/PropertyCreate'
 *     responses:
 *       200:
 *         description: Updated property
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PropertyResponse'
 *
 *   delete:
 *     tags: [Properties]
 *     summary: Delete a property (Seller – own / Admin – any)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: object
 *                   properties:
 *                     message: { type: string }
 *
 * /properties/{id}/approve:
 *   patch:
 *     tags: [Properties]
 *     summary: Approve or reject a property listing (Admin only)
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
 *               status: { type: string, enum: [approved, rejected], example: approved }
 *     responses:
 *       200:
 *         description: Updated property
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PropertyResponse'
 */

/* PUBLIC */
router.get("/", ctrl.search);

/* SELLER */
router.post(
  "/",
  authenticate,
  authorise(UserRole.Seller),
  validate(createSchema),
  ctrl.create,
);
router.get("/seller", authenticate, authorise(UserRole.Seller), ctrl.listOwn);

/* single-resource */
router.get("/:id", ctrl.getOne);
router.put(
  "/:id",
  authenticate,
  authorise(UserRole.Seller),
  validate(updateSchema),
  ctrl.update,
);
router.delete(
  "/:id",
  authenticate,
  authorise(UserRole.Seller, UserRole.Admin),
  ctrl.remove,
);
router.patch(
  "/:id/approve",
  authenticate,
  authorise(UserRole.Admin),
  validate(approveSchema),
  ctrl.approve,
);

export default router;
