import express from "express";
import {
  registerForEvent,
  unregisterFromEvent,
  getMyRegistrations,
  checkRegistration,
} from "../controllers/registrationController.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

router.get("/my", verifyToken, getMyRegistrations);
router.get("/:id/check", verifyToken, checkRegistration);
router.post("/:id/register", verifyToken, registerForEvent);
router.delete("/:id/unregister", verifyToken, unregisterFromEvent);

export default router;
