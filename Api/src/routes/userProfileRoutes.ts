import { Router } from "express";

import { authenticate } from "../middlewares/authenticate.js";

import {
  getProfile,
  updateProfile,
  changePassword,
} from "../controllers/userProfileController.js";

const router = Router();

router.use(authenticate);

router.get("/", getProfile);

router.put("/", updateProfile);

router.put("/password", changePassword);

export default router;