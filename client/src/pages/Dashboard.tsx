import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import api from "@/services/api";
import { CalendarDays, Users, PlusCircle, LogOut, Radio, Ticket } from "lucide-react";

interface Event {
  _id: string;
  title: string;
  date: string;
  location: string;
  capacity: number;
  attendees: string[];
  isLive: boolean;
  category: string;
}

interface Registration {
  _id: string;
  eventId: Event;
  status: string;
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [myEvents, setMyEvents] = useState<Event[]>([]);
  const [myRegistrations, setMyRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        if (user?.role === "organiser" || user?.role === "admin") {
          const res = await api.get("/events/my");
          setMyEvents(res.data.events);
        }
        const regRes = await api.get("/registrations/my");
        setMyRegistrations(regRes.data.registrations);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    if (user) load();
  }, [user]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-purple-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Ambient bg */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 h-[400px] w-[400px] rounded-full bg-purple-500/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-blue-500/10 blur-[120px]" />
      </div>

      {/* Header */}
      <header className="border-b border-white/10 bg-black/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-2xl font-bold">
            <span className="bg-gradient-to-r from-lime-400 to-green-500 bg-clip-text text-transparent">Event</span>
            <span className="text-white">Sphere</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm capitalize text-gray-300">
              {user?.role}
            </span>
            <span className="text-gray-300">{user?.name}</span>
            <button onClick={handleLogout} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-300 hover:border-red-500/40 hover:text-red-400 transition-all">
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">
        {/* Welcome */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold">Welcome back, <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">{user?.name}</span></h1>
          <p className="mt-2 text-gray-400">Here's what's happening in your EventSphere</p>
        </div>

        {/* Stats */}
        <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard icon={<Ticket size={24} />} label="My Registrations" value={myRegistrations.length} color="from-blue-500 to-purple-500" />
          {(user?.role === "organiser" || user?.role === "admin") && (
            <StatCard icon={<CalendarDays size={24} />} label="My Events" value={myEvents.length} color="from-purple-500 to-pink-500" />
          )}
          {(user?.role === "organiser" || user?.role === "admin") && (
            <StatCard icon={<Users size={24} />} label="Total Attendees" value={myEvents.reduce((a, e) => a + e.attendees.length, 0)} color="from-green-500 to-lime-500" />
          )}
        </div>

        {/* Quick actions */}
        <div className="mb-10 flex flex-wrap gap-3">
          <Link to="/events" className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 px-5 py-3 font-semibold text-white transition-all hover:scale-105 hover:shadow-[0_0_25px_rgba(168,85,247,0.4)]">
            <CalendarDays size={18} /> Browse Events
          </Link>
          {(user?.role === "organiser" || user?.role === "admin") && (
            <Link to="/create-event" className="flex items-center gap-2 rounded-xl border border-purple-500/40 bg-purple-500/10 px-5 py-3 font-semibold text-purple-300 transition-all hover:bg-purple-500/20">
              <PlusCircle size={18} /> Create Event
            </Link>
          )}
        </div>

        {/* Registered events */}
        <section className="mb-10">
          <h2 className="mb-4 text-2xl font-bold">My Registered Events</h2>
          {myRegistrations.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-gray-400">
              You haven't registered for any events yet.{" "}
              <Link to="/events" className="text-blue-400 hover:underline">Browse events</Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {myRegistrations.map((reg) => reg.eventId && (
                <EventCard key={reg._id} event={reg.eventId} showJoin />
              ))}
            </div>
          )}
        </section>

        {/* My created events (organiser) */}
        {(user?.role === "organiser" || user?.role === "admin") && (
          <section>
            <h2 className="mb-4 text-2xl font-bold">Events I'm Organising</h2>
            {myEvents.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-gray-400">
                You haven't created any events yet.{" "}
                <Link to="/create-event" className="text-purple-400 hover:underline">Create one</Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {myEvents.map((event) => (
                  <EventCard key={event._id} event={event} showManage />
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
      <div className={`mb-3 inline-flex rounded-xl bg-gradient-to-r ${color} p-2.5 text-white`}>{icon}</div>
      <div className="text-3xl font-bold">{value}</div>
      <div className="mt-1 text-sm text-gray-400">{label}</div>
    </div>
  );
}

function EventCard({ event, showJoin, showManage }: { event: Event; showJoin?: boolean; showManage?: boolean }) {
  return (
    <div className="group rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm transition-all hover:border-purple-500/40 hover:bg-white/10">
      <div className="mb-3 flex items-start justify-between">
        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-gray-400">
          {event.category || "General"}
        </span>
        {event.isLive && (
          <span className="flex items-center gap-1 rounded-full bg-red-500/20 px-2.5 py-0.5 text-xs font-semibold text-red-400">
            <Radio size={10} className="animate-pulse" /> LIVE
          </span>
        )}
      </div>
      <h3 className="mb-1 font-semibold text-white line-clamp-1">{event.title}</h3>
      <p className="mb-1 text-sm text-gray-400">{new Date(event.date).toLocaleDateString()}</p>
      <p className="mb-3 text-sm text-gray-500">{event.location}</p>
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>{event.attendees?.length || 0} / {event.capacity} attendees</span>
        <div className="flex gap-2">
          {showJoin && event.isLive && (
            <Link to={`/room/${event._id}`} className="rounded-lg bg-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/30 transition-all">
              Join Live
            </Link>
          )}
          <Link to={`/events/${event._id}`} className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs hover:bg-white/10 transition-all">
            {showManage ? "Manage" : "View"}
          </Link>
        </div>
      </div>
    </div>
  );
}
