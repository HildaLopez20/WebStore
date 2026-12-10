import type { RequestHandler } from "express";

import { addressService } from "../services/addressService.js";

import {
  createAddressSchema,
  updateAddressSchema,
} from "../validators/addressSchema.js";

export const getAddresses: RequestHandler =
  async (_req, res, next) => {
    try {
      const userId = res.locals.auth.userId;

      const addresses =
        await addressService.getAddresses(userId);

      res.json(addresses);
    } catch (error) {
      next(error);
    }
  };

export const getAddressById: RequestHandler =
  async (req, res, next) => {
    try {
      const userId = res.locals.auth.userId;
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({
          message: "ID inválido",
        });
        return;
      }

      const address =
        await addressService.getAddressById(
          userId,
          id
        );

      if (!address) {
        res.status(404).json({
          message: "Dirección no encontrada",
        });
        return;
      }

      res.json(address);
    } catch (error) {
      next(error);
    }
  };

export const createAddress: RequestHandler =
  async (req, res, next) => {
    try {
      const userId = res.locals.auth.userId;

      const result = createAddressSchema.safeParse(
        req.body
      );

      if (!result.success) {
        res.status(400).json({
          message: "Datos inválidos",
          errors: result.error.issues,
        });
        return;
      }

      const address =
        await addressService.createAddress(
          userId,
          result.data
        );

      res.status(201).json({
        message: "Dirección registrada correctamente",
        address,
      });
    } catch (error) {
      next(error);
    }
  };

export const updateAddress: RequestHandler =
  async (req, res, next) => {
    try {
      const userId = res.locals.auth.userId;
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({
          message: "ID inválido",
        });
        return;
      }

      const result = updateAddressSchema.safeParse(
        req.body
      );

      if (!result.success) {
        res.status(400).json({
          message: "Datos inválidos",
          errors: result.error.issues,
        });
        return;
      }

      const address =
        await addressService.updateAddress(
          userId,
          id,
          result.data
        );

      res.json({
        message: "Dirección actualizada correctamente",
        address,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === "Dirección no encontrada"
      ) {
        res.status(404).json({
          message: error.message,
        });
        return;
      }

      next(error);
    }
  };

export const deleteAddress: RequestHandler =
  async (req, res, next) => {
    try {
      const userId = res.locals.auth.userId;
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({
          message: "ID inválido",
        });
        return;
      }

      const result =
        await addressService.deleteAddress(
          userId,
          id
        );

      if (result.count === 0) {
        res.status(404).json({
          message: "Dirección no encontrada",
        });
        return;
      }

      res.json({
        message: "Dirección eliminada correctamente",
      });
    } catch (error) {
      next(error);
    }
  };