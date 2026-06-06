import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "@/services/api";
import { CalendarDays, MapPin, Users, Radio, Search } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface Event {
  _id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  capacity: number;
  attendees: string[];
  isLive: boolean;
  category: string;
  createdBy: { name: string };
}

export default function Events() {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [filtered, setFiltered] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.get("/events")
      .then((res) => {
        setEvents(res.data.events);
        setFiltered(res.data.events);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(events.filter((e) =>
      e.title.toLowerCase().includes(q) ||
      e.description.toLowerCase().includes(q) ||
      e.location.toLowerCase().includes(q) ||
      (e.category || "").toLowerCase().includes(q)
    ));
  }, [search, events]);

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute top-0 right-0 h-[400px] w-[400px] rounded-full bg-blue-500/10 blur-[120px]" />
        <div className="absolute bottom-0 left-0 h-[400px] w-[400px] rounded-full bg-purple-500/10 blur-[120px]" />
      </div>

      <header className="border-b border-white/10 bg-black/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-2xl font-bold">
            <span className="bg-gradient-to-r from-lime-400 to-green-500 bg-clip-text text-transparent">Event</span>
            <span className="text-white">Sphere</span>
          </Link>
          <div className="flex items-center gap-3">
            {user ? (
              <Link to="/dashboard" className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-300 hover:bg-white/10 transition-all">
                Dashboard
              </Link>
            ) : (
              <Link to="/login" className="rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 px-4 py-2 text-sm font-semibold text-white">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8">
          <h1 className="text-4xl font-bold">Explore Events</h1>
          <p className="mt-2 text-gray-400">Discover and join amazing events happening right now</p>
        </div>

        {/* Search */}
        <div className="mb-8 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 backdrop-blur-sm">
          <Search size={20} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search events by name, location, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-white placeholder:text-gray-500 outline-none"
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-purple-500 border-t-transparent" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-12 text-center text-gray-400">
            {search ? "No events match your search." : "No events yet. Check back soon!"}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((event) => (
              <Link key={event._id} to={`/events/${event._id}`}
                className="group rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition-all hover:border-purple-500/50 hover:bg-white/10 hover:-translate-y-1">
                <div className="mb-4 flex items-start justify-between">
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-gray-400">
                    {event.category || "General"}
                  </span>
                  {event.isLive && (
                    <span className="flex items-center gap-1 rounded-full bg-red-500/20 px-2.5 py-1 text-xs font-semibold text-red-400">
                      <Radio size={10} className="animate-pulse" /> LIVE
                    </span>
                  )}
                </div>
                <h3 className="mb-2 text-lg font-bold text-white group-hover:text-purple-300 transition-colors line-clamp-2">
                  {event.title}
                </h3>
                <p className="mb-4 text-sm text-gray-400 line-clamp-2">{event.description}</p>
                <div className="space-y-2 text-sm text-gray-500">
                  <div className="flex items-center gap-2">
                    <CalendarDays size={14} className="text-gray-400" />
                    {new Date(event.date).toLocaleDateString("en-US", { dateStyle: "medium" })}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-gray-400" />
                    {event.location}
                  </div>
                  <div className="flex items-center gap-2">
                    <Users size={14} className="text-gray-400" />
                    {event.attendees?.length || 0} / {event.capacity} spots filled
                  </div>
                </div>
                {/* capacity bar */}
                <div className="mt-4">
                  <div className="h-1.5 w-full rounded-full bg-white/10">
                    <div
                      className="h-1.5 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all"
                      style={{ width: `${Math.min(100, ((event.attendees?.length || 0) / event.capacity) * 100)}%` }}
                    />
                  </div>
                </div>
                <p className="mt-2 text-xs text-gray-500">By {event.createdBy?.name}</p>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
