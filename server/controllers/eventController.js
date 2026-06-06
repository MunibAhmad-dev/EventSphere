import Event from "../models/Event.js";
import Registration from "../models/Registration.js";

export const getEvents = async (req, res) => {
  try {
    const events = await Event.find().populate("createdBy", "name email").sort({ date: 1 });
    res.json({ events });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate("createdBy", "name email").populate("attendees", "name email");
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({ event });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createEvent = async (req, res) => {
  try {
    const { title, description, date, location, capacity, category } = req.body;
    if (!title || !description || !date)
      return res.status(400).json({ message: "Title, description and date are required" });

    const event = await Event.create({
      title,
      description,
      date,
      location,
      capacity,
      category,
      createdBy: req.user.userId,
    });

    res.status(201).json({ message: "Event created", event });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (event.createdBy.toString() !== req.user.userId && req.user.role !== "admin")
      return res.status(403).json({ message: "Forbidden" });

    const updated = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ message: "Event updated", event: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (event.createdBy.toString() !== req.user.userId && req.user.role !== "admin")
      return res.status(403).json({ message: "Forbidden" });

    await Event.findByIdAndDelete(req.params.id);
    await Registration.deleteMany({ eventId: req.params.id });
    res.json({ message: "Event deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const toggleLive = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (event.createdBy.toString() !== req.user.userId && req.user.role !== "admin")
      return res.status(403).json({ message: "Forbidden" });

    event.isLive = !event.isLive;
    await event.save();
    res.json({ message: `Event is now ${event.isLive ? "live" : "offline"}`, event });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ createdBy: req.user.userId }).sort({ createdAt: -1 });
    res.json({ events });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
