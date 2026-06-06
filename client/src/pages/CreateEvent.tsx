import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "@/services/api";
import { ArrowLeft } from "lucide-react";

const CATEGORIES = ["General", "Tech", "Music", "Business", "Art", "Sports", "Education", "Health"];

export default function CreateEvent() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    location: "Online",
    capacity: 100,
    category: "General",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: name === "capacity" ? Number(value) : value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/events", form);
      navigate(`/events/${res.data.event._id}`);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || "Failed to create event");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-gray-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all";

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 h-[400px] w-[400px] rounded-full bg-purple-500/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-pink-500/10 blur-[120px]" />
      </div>

      <header className="border-b border-white/10 bg-black/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
            <ArrowLeft size={18} /> Back
          </button>
          <Link to="/" className="text-xl font-bold">
            <span className="bg-gradient-to-r from-lime-400 to-green-500 bg-clip-text text-transparent">Event</span>
            <span className="text-white">Sphere</span>
          </Link>
          <span className="text-sm text-gray-500">Create Event</span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="mb-2 text-4xl font-bold">Create a New Event</h1>
        <p className="mb-8 text-gray-400">Fill in the details below to publish your event.</p>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">Event Title *</label>
            <input name="title" value={form.title} onChange={handleChange} required placeholder="e.g. Web Dev Bootcamp 2024"
              className={inputClass} />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">Description *</label>
            <textarea name="description" value={form.description} onChange={handleChange} required rows={4}
              placeholder="Tell people what your event is about..."
              className={`${inputClass} resize-none`} />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">Date & Time *</label>
              <input name="date" type="datetime-local" value={form.date} onChange={handleChange} required className={inputClass} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">Category</label>
              <select name="category" value={form.category} onChange={handleChange} className={inputClass}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">Location</label>
              <input name="location" value={form.location} onChange={handleChange} placeholder="Online / City, Venue" className={inputClass} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">Capacity</label>
              <input name="capacity" type="number" min={1} max={10000} value={form.capacity} onChange={handleChange} className={inputClass} />
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 py-4 text-lg font-semibold text-white transition-all hover:scale-[1.01] hover:shadow-[0_0_35px_rgba(168,85,247,0.4)] disabled:opacity-60">
            {loading ? "Creating..." : "Publish Event"}
          </button>
        </form>
      </main>
    </div>
  );
}
