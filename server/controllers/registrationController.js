import Registration from "../models/Registration.js";
import Event from "../models/Event.js";

export const registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (event.attendees.length >= event.capacity)
      return res.status(400).json({ message: "Event is full" });

    const existing = await Registration.findOne({ userId: req.user.userId, eventId: req.params.id });
    if (existing) return res.status(400).json({ message: "Already registered" });

    await Registration.create({ userId: req.user.userId, eventId: req.params.id });
    event.attendees.push(req.user.userId);
    await event.save();

    res.status(201).json({ message: "Registered successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const unregisterFromEvent = async (req, res) => {
  try {
    const reg = await Registration.findOneAndDelete({ userId: req.user.userId, eventId: req.params.id });
    if (!reg) return res.status(404).json({ message: "Not registered" });

    await Event.findByIdAndUpdate(req.params.id, { $pull: { attendees: req.user.userId } });
    res.json({ message: "Unregistered successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyRegistrations = async (req, res) => {
  try {
    const regs = await Registration.find({ userId: req.user.userId }).populate("eventId");
    res.json({ registrations: regs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const checkRegistration = async (req, res) => {
  try {
    const reg = await Registration.findOne({ userId: req.user.userId, eventId: req.params.id });
    res.json({ registered: !!reg });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
