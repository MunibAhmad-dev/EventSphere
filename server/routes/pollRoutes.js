import express from "express";
import { createPoll, getPollsForRoom, voteOnPoll } from "../controllers/pollController.js";
import { verifyToken, allowRoles } from "../middleware/auth.js";

const router = express.Router();

router.get("/room/:roomId", verifyToken, getPollsForRoom);
router.post("/", verifyToken, allowRoles("organiser", "admin"), createPoll);
router.post("/:pollId/vote", verifyToken, voteOnPoll);

export default router;
