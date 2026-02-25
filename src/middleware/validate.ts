/* middleware/validate.ts */
import { Request, Response, NextFunction } from "express";
import Joi from "joi";
import { apiError } from "../utils/response";

type Source = "body" | "query" | "params";

/**
 * Returns an Express middleware that validates `req[source]` against the
 * supplied Joi schema and replaces it with the sanitised value.
 */
export const validate =
  (schema: Joi.ObjectSchema, source: Source = "body") =>
  (req: Request, res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
    });
    if (error) {
      apiError(res, 400, error.details.map((d) => d.message).join("; "));
      return;
    }
    (req as unknown as Record<string, unknown>)[source] = value; // sanitised payload
    next();
  };
