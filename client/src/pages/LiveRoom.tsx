import { useEffect, useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "@/services/api";
import socket from "@/services/socket";
import { useAuth } from "@/context/AuthContext";
import { Send, Radio, ArrowLeft, PlusCircle, Users, X } from "lucide-react";

interface ChatMessage {
  _id?: string;
  userId: string;
  userName: string;
  message: string;
  createdAt?: string;
}

interface Poll {
  _id: string;
  question: string;
  options: string[];
  votes: number[];
  voters: string[];
  active: boolean;
}

interface Event {
  _id: string;
  title: string;
  isLive: boolean;
  createdBy: { _id: string };
}

export default function LiveRoom() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [event, setEvent] = useState<Event | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [input, setInput] = useState("");
  const [onlineCount, setOnlineCount] = useState(1);
  const [showPollForm, setShowPollForm] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const [pollLoading, setPollLoading] = useState(false);
  const [tab, setTab] = useState<"chat" | "polls">("chat");

  const bottomRef = useRef<HTMLDivElement>(null);
  const roomId = id!;

  useEffect(() => {
    if (!user) { navigate("/login"); return; }

    const load = async () => {
      try {
        const [evRes, msgRes, pollRes] = await Promise.all([
          api.get(`/events/${roomId}`),
          api.get(`/messages/${roomId}`),
          api.get(`/polls/room/${roomId}`),
        ]);
        setEvent(evRes.data.event);
        setMessages(msgRes.data.messages);
        setPolls(pollRes.data.polls);
      } catch {
        navigate("/events");
      }
    };
    load();

    socket.connect();
    socket.emit("join_room", roomId);

    socket.on("receive_message", (data: ChatMessage) => {
      setMessages((prev) => [...prev, data]);
    });

    socket.on("user_joined", () => {
      setOnlineCount((c) => c + 1);
    });

    socket.on("poll_update", (poll: Poll) => {
      setPolls((prev) => {
        const idx = prev.findIndex((p) => p._id === poll._id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = poll;
          return next;
        }
        return [poll, ...prev];
      });
    });

    return () => {
      socket.emit("leave_room", roomId);
      socket.off("receive_message");
      socket.off("user_joined");
      socket.off("poll_update");
      socket.disconnect();
    };
  }, [roomId, user, navigate]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user) return;
    socket.emit("send_message", { roomId, userId: user.id, userName: user.name, message: input.trim() });
    setInput("");
  };

  const handleVote = async (pollId: string, optionIndex: number) => {
    try {
      const res = await api.post(`/polls/${pollId}/vote`, { optionIndex });
      const updated: Poll = res.data.poll;
      setPolls((prev) => prev.map((p) => (p._id === pollId ? updated : p)));
      socket.emit("poll_voted", { ...updated, roomId });
    } catch {
      // already voted — ignore
    }
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    const opts = pollOptions.filter((o) => o.trim());
    if (!pollQuestion.trim() || opts.length < 2) return;
    setPollLoading(true);
    try {
      const res = await api.post("/polls", { question: pollQuestion, options: opts, roomId });
      const poll: Poll = res.data.poll;
      setPolls((prev) => [poll, ...prev]);
      socket.emit("poll_created", { ...poll, roomId });
      setPollQuestion("");
      setPollOptions(["", ""]);
      setShowPollForm(false);
      setTab("polls");
    } catch {
      // ignore
    } finally {
      setPollLoading(false);
    }
  };

  const isOrganiser = user && event && (event.createdBy._id === user.id || user.role === "admin");

  const totalVotes = (poll: Poll) => poll.votes.reduce((a, v) => a + v, 0);
  const hasVoted = (poll: Poll) => user && poll.voters.includes(user.id);

  return (
    <div className="flex h-screen flex-col bg-black text-white overflow-hidden">
      {/* Header */}
      <header className="flex-shrink-0 border-b border-white/10 bg-black/80 backdrop-blur-xl px-4 py-3">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-white transition-colors">
              <ArrowLeft size={20} />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1.5 rounded-full bg-red-500/20 px-2.5 py-0.5 text-xs font-semibold text-red-400">
                  <Radio size={10} className="animate-pulse" /> LIVE
                </span>
                <h1 className="text-sm font-semibold text-white line-clamp-1">{event?.title}</h1>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
                <Users size={10} /> {onlineCount} online
              </div>
            </div>
          </div>
          <Link to="/" className="text-lg font-bold">
            <span className="bg-gradient-to-r from-lime-400 to-green-500 bg-clip-text text-transparent">Event</span>
            <span className="text-white">Sphere</span>
          </Link>
        </div>
      </header>

      {/* Tab bar */}
      <div className="flex-shrink-0 flex border-b border-white/10 bg-black/60">
        {(["chat", "polls"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-3 text-sm font-medium capitalize transition-all ${tab === t ? "border-b-2 border-purple-500 text-white" : "text-gray-500 hover:text-gray-300"}`}>
            {t} {t === "polls" && polls.length > 0 && <span className="ml-1 rounded-full bg-purple-500/20 px-1.5 py-0.5 text-xs text-purple-400">{polls.length}</span>}
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-hidden">
        {/* Chat Tab */}
        {tab === "chat" && (
          <div className="flex h-full flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
              {messages.length === 0 && (
                <div className="text-center text-gray-500 text-sm py-8">
                  No messages yet. Say hello!
                </div>
              )}
              {messages.map((msg, i) => {
                const isMe = msg.userId === user?.id;
                return (
                  <div key={msg._id || i} className={`flex gap-3 ${isMe ? "flex-row-reverse" : ""}`}>
                    <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${isMe ? "bg-gradient-to-r from-blue-500 to-purple-500" : "bg-gradient-to-r from-green-500 to-lime-500"}`}>
                      {msg.userName[0].toUpperCase()}
                    </div>
                    <div className={`max-w-[75%] ${isMe ? "items-end" : "items-start"} flex flex-col gap-1`}>
                      <span className="text-xs text-gray-500">{isMe ? "You" : msg.userName}</span>
                      <div className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${isMe ? "rounded-tr-sm bg-gradient-to-r from-blue-500/30 to-purple-500/30 border border-purple-500/30" : "rounded-tl-sm bg-white/10 border border-white/10"}`}>
                        {msg.message}
                      </div>
                      {msg.createdAt && (
                        <span className="text-xs text-gray-600">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={sendMessage} className="flex-shrink-0 border-t border-white/10 bg-black/60 p-4">
              <div className="flex items-center gap-3">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a message..."
                  maxLength={500}
                  className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-gray-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all"
                />
                <button type="submit" disabled={!input.trim()}
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white transition-all hover:scale-105 disabled:opacity-40">
                  <Send size={18} />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Polls Tab */}
        {tab === "polls" && (
          <div className="h-full overflow-y-auto px-4 py-4 space-y-4">
            {/* Create poll (organiser only) */}
            {isOrganiser && (
              <div>
                {!showPollForm ? (
                  <button onClick={() => setShowPollForm(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-purple-500/40 bg-purple-500/5 py-3.5 text-sm text-purple-400 hover:bg-purple-500/10 transition-all">
                    <PlusCircle size={16} /> Create a Poll
                  </button>
                ) : (
                  <form onSubmit={handleCreatePoll} className="rounded-2xl border border-purple-500/30 bg-purple-500/5 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-purple-300">New Poll</h3>
                      <button type="button" onClick={() => setShowPollForm(false)} className="text-gray-500 hover:text-gray-300">
                        <X size={18} />
                      </button>
                    </div>
                    <input value={pollQuestion} onChange={(e) => setPollQuestion(e.target.value)} placeholder="Ask a question..."
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-gray-500 focus:border-purple-500 focus:outline-none transition-all" />
                    {pollOptions.map((opt, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <input value={opt} onChange={(e) => { const o = [...pollOptions]; o[i] = e.target.value; setPollOptions(o); }}
                          placeholder={`Option ${i + 1}`}
                          className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-gray-500 focus:border-purple-500 focus:outline-none transition-all" />
                        {pollOptions.length > 2 && (
                          <button type="button" onClick={() => setPollOptions(pollOptions.filter((_, j) => j !== i))} className="text-gray-500 hover:text-red-400">
                            <X size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                    {pollOptions.length < 5 && (
                      <button type="button" onClick={() => setPollOptions([...pollOptions, ""])} className="text-xs text-purple-400 hover:text-purple-300">
                        + Add option
                      </button>
                    )}
                    <button type="submit" disabled={pollLoading}
                      className="w-full rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
                      {pollLoading ? "Creating..." : "Launch Poll"}
                    </button>
                  </form>
                )}
              </div>
            )}

            {polls.length === 0 && (
              <div className="text-center text-gray-500 text-sm py-8">
                No polls yet.{isOrganiser ? " Create one above!" : " Wait for the organiser."}
              </div>
            )}

            {polls.map((poll) => {
              const total = totalVotes(poll);
              const voted = hasVoted(poll);
              return (
                <div key={poll._id} className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                  <h3 className="mb-4 font-semibold text-white">{poll.question}</h3>
                  <div className="space-y-3">
                    {poll.options.map((opt, i) => {
                      const pct = total > 0 ? Math.round((poll.votes[i] / total) * 100) : 0;
                      return (
                        <button key={i} onClick={() => !voted && handleVote(poll._id, i)} disabled={!!voted}
                          className={`relative w-full overflow-hidden rounded-xl border px-4 py-3 text-left text-sm transition-all ${voted ? "cursor-default border-white/10" : "border-white/10 hover:border-purple-500/50"}`}>
                          {/* Progress fill */}
                          {voted && (
                            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 transition-all"
                              style={{ width: `${pct}%` }} />
                          )}
                          <div className="relative flex items-center justify-between">
                            <span className="text-gray-200">{opt}</span>
                            {voted && (
                              <span className="text-xs font-semibold text-purple-400">{pct}%</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-3 text-right text-xs text-gray-500">{total} vote{total !== 1 ? "s" : ""}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
