import express from "express";
import {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  toggleLive,
  getMyEvents,
} from "../controllers/eventController.js";
import { verifyToken, allowRoles } from "../middleware/auth.js";

const router = express.Router();

router.get("/", getEvents);
router.get("/my", verifyToken, getMyEvents);
router.get("/:id", getEvent);
router.post("/", verifyToken, allowRoles("organiser", "admin"), createEvent);
router.put("/:id", verifyToken, updateEvent);
router.delete("/:id", verifyToken, deleteEvent);
router.patch("/:id/live", verifyToken, toggleLive);

export default router;
