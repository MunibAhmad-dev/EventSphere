import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { CalendarDays, MapPin, Users, Radio, ArrowLeft, Trash2, ToggleLeft, ToggleRight } from "lucide-react";

interface Event {
  _id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  capacity: number;
  attendees: { _id: string; name: string; email: string }[];
  isLive: boolean;
  category: string;
  createdBy: { _id: string; name: string; email: string };
}

export default function EventDetails() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [registered, setRegistered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/events/${id}`);
        setEvent(res.data.event);
        if (user) {
          const regRes = await api.get(`/registrations/${id}/check`);
          setRegistered(regRes.data.registered);
        }
      } catch {
        navigate("/events");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, user, navigate]);

  const handleRegister = async () => {
    if (!user) { navigate("/login"); return; }
    setActionLoading(true);
    setError("");
    try {
      if (registered) {
        await api.delete(`/registrations/${id}/unregister`);
        setRegistered(false);
        setEvent((e) => e ? { ...e, attendees: e.attendees.filter((a) => a._id !== user.id) } : e);
      } else {
        await api.post(`/registrations/${id}/register`);
        setRegistered(true);
        setEvent((e) => e ? { ...e, attendees: [...e.attendees, { _id: user.id, name: user.name, email: "" }] } : e);
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || "Action failed");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this event?")) return;
    try {
      await api.delete(`/events/${id}`);
      navigate("/dashboard");
    } catch {
      setError("Failed to delete event");
    }
  };

  const handleToggleLive = async () => {
    try {
      const res = await api.patch(`/events/${id}/live`);
      setEvent((e) => e ? { ...e, isLive: res.data.event.isLive } : e);
    } catch {
      setError("Failed to toggle live status");
    }
  };

  const isOwner = user && event && event.createdBy._id === user.id;
  const canManage = isOwner || user?.role === "admin";

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center bg-black">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-purple-500 border-t-transparent" />
    </div>
  );

  if (!event) return null;

  const spotsLeft = event.capacity - event.attendees.length;
  const isFull = spotsLeft <= 0;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute top-0 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-purple-500/10 blur-[150px]" />
      </div>

      <header className="border-b border-white/10 bg-black/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
            <ArrowLeft size={18} /> Back
          </button>
          <Link to="/" className="text-xl font-bold">
            <span className="bg-gradient-to-r from-lime-400 to-green-500 bg-clip-text text-transparent">Event</span>
            <span className="text-white">Sphere</span>
          </Link>
          {user ? (
            <Link to="/dashboard" className="text-sm text-gray-400 hover:text-white transition-colors">Dashboard</Link>
          ) : (
            <Link to="/login" className="text-sm text-gray-400 hover:text-white transition-colors">Sign In</Link>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10">
        {/* Category + Live badge */}
        <div className="mb-4 flex items-center gap-3">
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-gray-400">
            {event.category || "General"}
          </span>
          {event.isLive && (
            <span className="flex items-center gap-1.5 rounded-full bg-red-500/20 px-3 py-1 text-sm font-semibold text-red-400">
              <Radio size={12} className="animate-pulse" /> LIVE NOW
            </span>
          )}
        </div>

        <h1 className="mb-4 text-4xl font-bold leading-tight">{event.title}</h1>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div>
        )}

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h2 className="mb-3 text-lg font-semibold">About this event</h2>
              <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{event.description}</p>
            </div>

            {/* Attendees list (owner only) */}
            {canManage && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                <h2 className="mb-3 text-lg font-semibold">Attendees ({event.attendees.length})</h2>
                {event.attendees.length === 0 ? (
                  <p className="text-gray-400 text-sm">No attendees yet.</p>
                ) : (
                  <div className="space-y-2">
                    {event.attendees.map((a) => (
                      <div key={a._id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-xs font-bold">
                          {a.name[0]}
                        </div>
                        <div>
                          <div className="text-sm font-medium">{a.name}</div>
                          <div className="text-xs text-gray-500">{a.email}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm space-y-4">
              <div className="flex items-center gap-3 text-gray-300">
                <CalendarDays size={18} className="text-purple-400" />
                <div>
                  <div className="text-sm text-gray-500">Date</div>
                  <div>{new Date(event.date).toLocaleDateString("en-US", { dateStyle: "long" })}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <MapPin size={18} className="text-purple-400" />
                <div>
                  <div className="text-sm text-gray-500">Location</div>
                  <div>{event.location}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <Users size={18} className="text-purple-400" />
                <div>
                  <div className="text-sm text-gray-500">Capacity</div>
                  <div>{event.attendees.length} / {event.capacity} registered</div>
                </div>
              </div>
              {/* Capacity bar */}
              <div>
                <div className="h-2 w-full rounded-full bg-white/10">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all"
                    style={{ width: `${Math.min(100, (event.attendees.length / event.capacity) * 100)}%` }}
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">{isFull ? "Event is full" : `${spotsLeft} spots remaining`}</p>
              </div>
              <p className="text-sm text-gray-500">Organised by <span className="text-white">{event.createdBy.name}</span></p>
            </div>

            {/* Register button */}
            {!canManage && (
              <button
                onClick={handleRegister}
                disabled={actionLoading || (isFull && !registered)}
                className={`w-full rounded-xl py-3.5 font-semibold transition-all ${registered
                  ? "border border-red-500/40 bg-red-500/10 text-red-400 hover:bg-red-500/20"
                  : isFull
                    ? "cursor-not-allowed border border-white/10 bg-white/5 text-gray-500"
                    : "bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:scale-[1.02] hover:shadow-[0_0_25px_rgba(168,85,247,0.4)]"
                } disabled:opacity-60`}
              >
                {actionLoading ? "Processing..." : registered ? "Cancel Registration" : isFull ? "Event Full" : "Register Now"}
              </button>
            )}

            {/* Join live room */}
            {event.isLive && registered && (
              <Link to={`/room/${event._id}`}
                className="flex items-center justify-center gap-2 w-full rounded-xl bg-gradient-to-r from-red-500 to-orange-500 py-3.5 font-semibold text-white hover:scale-[1.02] hover:shadow-[0_0_25px_rgba(239,68,68,0.4)] transition-all">
                <Radio size={16} className="animate-pulse" /> Join Live Room
              </Link>
            )}

            {/* Owner actions */}
            {canManage && (
              <div className="space-y-3">
                <button
                  onClick={handleToggleLive}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl border py-3 font-semibold transition-all ${event.isLive
                    ? "border-red-500/40 bg-red-500/10 text-red-400 hover:bg-red-500/20"
                    : "border-green-500/40 bg-green-500/10 text-green-400 hover:bg-green-500/20"
                  }`}
                >
                  {event.isLive ? <><ToggleRight size={18} /> End Live</> : <><ToggleLeft size={18} /> Go Live</>}
                </button>
                {event.isLive && (
                  <Link to={`/room/${event._id}`}
                    className="flex items-center justify-center gap-2 w-full rounded-xl bg-gradient-to-r from-red-500 to-orange-500 py-3 font-semibold text-white hover:scale-[1.02] transition-all">
                    <Radio size={16} /> Open Live Room
                  </Link>
                )}
                <button
                  onClick={handleDelete}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 py-3 text-sm text-red-400 hover:bg-red-500/20 transition-all">
                  <Trash2 size={16} /> Delete Event
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
