
import type { RequestHandler } from "express";
import { z } from "zod";

type RequestSchemas = {
  body?: z.ZodType;
  params?: z.ZodType;
  query?: z.ZodType;
};

export const validateRequest = (
  schemas: RequestSchemas
): RequestHandler => {

  return (req, res, next) => {
    try {
      const validated: Record<string, unknown> = {};

      if (schemas.body) {
        validated.body = schemas.body.parse(req.body);
      }

      if (schemas.params) {
        validated.params = schemas.params.parse(req.params);
      }

      if (schemas.query) {
        validated.query = schemas.query.parse(req.query);
      }

      res.locals.validated = validated;

      next();

    } catch (error) {

      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          requestId: req.id,
          error: {
            code: "VALIDATION_ERROR",
            message: "Los datos proporcionados son inválidos",
            details: error.issues,
          },
        });

        return;
      }

      next(error);
    }
  };
};

