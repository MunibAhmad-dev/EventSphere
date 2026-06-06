import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";

const floatStyle = `
  @keyframes float1 { 0%,100% { transform:translate(0,0) } 50% { transform:translate(120px,80px) } }
  @keyframes float2 { 0%,100% { transform:translate(0,0) } 50% { transform:translate(-150px,-100px) } }
  @keyframes float3 { 0%,100% { transform:translate(0,0) } 50% { transform:translate(80px,-120px) } }
  .animate-float1 { animation:float1 18s ease-in-out infinite }
  .animate-float2 { animation:float2 22s ease-in-out infinite }
  .animate-float3 { animation:float3 16s ease-in-out infinite }
`;

export default function Signup() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) { setError("Passwords do not match"); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters"); return; }
    setLoading(true);
    try {
      await register(name, email, password);
      navigate("/dashboard");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-black">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-[-200px] left-[-150px] h-[500px] w-[500px] rounded-full bg-lime-400/20 blur-[140px] animate-float1" />
        <div className="absolute bottom-[-250px] right-[-200px] h-[600px] w-[600px] rounded-full bg-yellow-300/20 blur-[160px] animate-float2" />
        <div className="absolute top-[40%] left-[45%] h-[300px] w-[300px] rounded-full bg-green-400/10 blur-[120px] animate-float3" />
      </div>
      <div className="absolute inset-0 bg-black/70" />
      <Navbar />
      <div className="relative z-10 flex min-h-screen items-center justify-center px-6 pt-16">
        <Card className="w-full max-w-xl rounded-3xl border border-white/10 bg-white/10 backdrop-blur-2xl shadow-[0_0_80px_rgba(255,255,255,0.05)]">
          <div className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-br from-white/10 via-transparent to-white/5" />
          <CardHeader className="relative z-10 px-10 pt-10 pb-6">
            <CardTitle className="text-5xl font-bold leading-tight text-white">Join EventSphere</CardTitle>
            <CardDescription className="mt-3 text-base leading-relaxed text-gray-300">
              Create your account and start exploring events.
            </CardDescription>
          </CardHeader>
          <CardContent className="relative z-10 px-10 pb-10">
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                  {error}
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="name" className="font-medium text-gray-200">Full Name</Label>
                <Input id="name" type="text" placeholder="John Doe" value={name}
                  onChange={(e) => setName(e.target.value)} required
                  className="h-14 rounded-xl border border-white/10 bg-white/5 px-5 text-white placeholder:text-gray-500 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 transition-all" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="font-medium text-gray-200">Email</Label>
                <Input id="email" type="email" placeholder="m@example.com" value={email}
                  onChange={(e) => setEmail(e.target.value)} required
                  className="h-14 rounded-xl border border-white/10 bg-white/5 px-5 text-white placeholder:text-gray-500 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 transition-all" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="font-medium text-gray-200">Create Password</Label>
                <Input id="password" type="password" placeholder="••••••••" value={password}
                  onChange={(e) => setPassword(e.target.value)} required
                  className="h-14 rounded-xl border border-white/10 bg-white/5 px-5 text-white placeholder:text-gray-500 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 transition-all" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password" className="font-medium text-gray-200">Confirm Password</Label>
                <Input id="confirm-password" type="password" placeholder="••••••••" value={confirm}
                  onChange={(e) => setConfirm(e.target.value)} required
                  className="h-14 rounded-xl border border-white/10 bg-white/5 px-5 text-white placeholder:text-gray-500 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 transition-all" />
              </div>
              <Button type="submit" disabled={loading}
                className="h-14 w-full rounded-xl bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-lg font-semibold text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_35px_rgba(168,85,247,0.5)] disabled:opacity-60">
                {loading ? "Creating account..." : "Sign Up"}
              </Button>
              <div className="pt-2 text-center">
                <Link to="/login" className="text-gray-300 transition-colors hover:text-blue-300">
                  Already have an account?{" "}
                  <span className="font-semibold text-blue-300">Login</span>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
      <style>{floatStyle}</style>
    </div>
  );
}
