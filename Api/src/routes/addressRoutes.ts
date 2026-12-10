import { Router } from "express";

import { authenticate } from "../middlewares/authenticate.js";

import {
  getAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  deleteAddress,
} from "../controllers/addressController.js";

const router = Router();

router.use(authenticate);

router.get("/", getAddresses);

router.get("/:id", getAddressById);

router.post("/", createAddress);

router.put("/:id", updateAddress);

router.delete("/:id", deleteAddress);

export default router;