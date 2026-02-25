import express from "express";
import * as ctrl from "../controllers/favoriteController";
import { authenticate, authorise } from "../middleware/auth";
import { UserRole } from "../types";

const router = express.Router();

/** ─────────────────────────────────────────────────────────
 * @swagger
 * tags:
 *   name: Favorites
 *   description: Buyer favourite-property management
 *
 * /favorites:
 *   get:
 *     tags: [Favorites]
 *     summary: Get all favourite properties for the authenticated buyer
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Array of favourite properties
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
 *
 * /favorites/{propertyId}:
 *   post:
 *     tags: [Favorites]
 *     summary: Add a property to favourites (Buyer only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: propertyId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       201:
 *         description: Added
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
 *       404:
 *         description: Property not found or not approved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *       409:
 *         description: Already in favourites
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *
 *   delete:
 *     tags: [Favorites]
 *     summary: Remove a property from favourites (Buyer only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: propertyId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Removed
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
 */

router.get("/", authenticate, authorise(UserRole.Buyer), ctrl.list);
router.post("/:propertyId", authenticate, authorise(UserRole.Buyer), ctrl.add);
router.delete(
  "/:propertyId",
  authenticate,
  authorise(UserRole.Buyer),
  ctrl.remove,
);

export default router;
