import Poll from "../models/Poll.js";

export const createPoll = async (req, res) => {
  try {
    const { question, options, roomId } = req.body;
    if (!question || !options || options.length < 2)
      return res.status(400).json({ message: "Question and at least 2 options required" });

    const poll = await Poll.create({
      roomId,
      question,
      options,
      votes: new Array(options.length).fill(0),
      createdBy: req.user.userId,
    });

    res.status(201).json({ poll });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPollsForRoom = async (req, res) => {
  try {
    const polls = await Poll.find({ roomId: req.params.roomId, active: true });
    res.json({ polls });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const voteOnPoll = async (req, res) => {
  try {
    const { optionIndex } = req.body;
    const poll = await Poll.findById(req.params.pollId);
    if (!poll) return res.status(404).json({ message: "Poll not found" });

    if (poll.voters.includes(req.user.userId))
      return res.status(400).json({ message: "Already voted" });

    if (optionIndex < 0 || optionIndex >= poll.options.length)
      return res.status(400).json({ message: "Invalid option" });

    poll.votes[optionIndex] += 1;
    poll.voters.push(req.user.userId);
    await poll.save();

    res.json({ poll });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
