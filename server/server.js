import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import { createServer } from "http";
import { Server } from "socket.io";
import connectDB from "./config/db.js";
import Message from "./models/Message.js";

dotenv.config();
connectDB();

import authRoutes from "./routes/authRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import registrationRoutes from "./routes/registrationRoutes.js";
import pollRoutes from "./routes/pollRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: { origin: "http://localhost:5173", credentials: true },
});

app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: "http://localhost:5173", credentials: true }));

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/polls", pollRoutes);
app.use("/api/messages", messageRoutes);

app.get("/", (req, res) => res.send("EventSphere API Running"));

// Socket.io real-time
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join_room", (roomId) => {
    socket.join(roomId);
    socket.to(roomId).emit("user_joined", { socketId: socket.id });
    console.log(`Socket ${socket.id} joined room ${roomId}`);
  });

  socket.on("leave_room", (roomId) => {
    socket.leave(roomId);
  });

  socket.on("send_message", async (data) => {
    const { roomId, userId, userName, message } = data;
    try {
      const saved = await Message.create({ roomId, userId, userName, message });
      io.to(roomId).emit("receive_message", {
        _id: saved._id,
        roomId,
        userId,
        userName,
        message,
        createdAt: saved.createdAt,
      });
    } catch (err) {
      console.error("Message save error:", err.message);
    }
  });

  socket.on("poll_created", (data) => {
    io.to(data.roomId).emit("poll_update", data);
  });

  socket.on("poll_voted", (data) => {
    io.to(data.roomId).emit("poll_update", data);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => console.log(`Server running on port ${PORT}`));
