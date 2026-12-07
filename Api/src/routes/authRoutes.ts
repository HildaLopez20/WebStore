import { Router } from "express";

import {
  register,
  loginUser,
  me,
} from "../controllers/authController.js";

import { authenticate } from "../middlewares/authenticate.js";

const router = Router();

router
  .post("/register", register)
  .post("/login", loginUser)
  .get("/me", authenticate, me);

export default router;