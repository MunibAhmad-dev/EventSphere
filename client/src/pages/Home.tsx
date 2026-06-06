import { Link } from "react-router-dom";
import FloatingLines from "@/components/FloatingLines";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import {
  CalendarDays,
  MessageCircle,
  ShieldCheck,
  Users,
  Zap,
  ArrowRight,
} from "lucide-react";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-white">
      {/* Background Ambient Lights */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-[-200px] left-[-150px] h-[500px] w-[500px] rounded-full bg-lime-400/20 blur-[140px] animate-float1"></div>

        <div className="absolute bottom-[-250px] right-[-200px] h-[600px] w-[600px] rounded-full bg-yellow-300/20 blur-[160px] animate-float2"></div>

        <div className="absolute top-[40%] left-[45%] h-[300px] w-[300px] rounded-full bg-green-400/10 blur-[120px] animate-float3"></div>
      </div>

      {/* Floating Lines Animation */}
      <div className="absolute inset-0 z-0 opacity-70">
        <FloatingLines
          enabledWaves={["top", "middle", "bottom"]}
          lineCount={[10, 15, 20]}
          lineDistance={[8, 6, 4]}
          bendRadius={5.0}
          bendStrength={-0.5}
          interactive={true}
          parallax={true}
        />
      </div>

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/70"></div>

      {/* Navbar */}
      <Navbar />

      {/* Hero Section */}
      <section className="relative z-10 flex min-h-screen items-center justify-center px-6">
        <div className="mx-auto grid max-w-7xl items-center gap-20 lg:grid-cols-2">
          {/* Left Content */}
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm text-gray-300 backdrop-blur-xl">
              <Zap className="h-4 w-4 text-lime-300" />
              Real-Time Event Management Platform
            </div>

            <h1 className="text-6xl font-black leading-tight md:text-7xl">
              Build The Future Of
              <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                {" "}
                Events
              </span>
            </h1>

            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-gray-300">
              EventSphere is a modern full-stack event platform where users can
              create events, join live rooms, chat in real-time, participate in
              polls, and manage everything through powerful dashboards.
            </p>

            {/* Buttons */}
            <div className="mt-10 flex flex-wrap gap-5">
              <Link to="/signup">
                <Button className="h-14 rounded-xl bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 px-8 text-lg font-semibold text-white transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_35px_rgba(168,85,247,0.5)]">
                  Get Started
                </Button>
              </Link>

              <Link to="/events">
                <Button
                  variant="outline"
                  className="h-14 rounded-xl border-white/10 bg-white/5 px-8 text-lg text-white backdrop-blur-xl hover:bg-white/10"
                >
                  Browse Events
                </Button>
              </Link>
            </div>

            {/* Features */}
            <div className="mt-14 grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: CalendarDays,
                  text: "Create & Manage Events",
                },
                {
                  icon: MessageCircle,
                  text: "Real-Time Live Chat",
                },
                {
                  icon: ShieldCheck,
                  text: "JWT Authentication",
                },
                {
                  icon: Users,
                  text: "Role-Based Dashboards",
                },
              ].map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20">
                    <item.icon className="h-6 w-6 text-blue-300" />
                  </div>

                  <span className="text-gray-200">{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Glass Card */}
          <div className="relative">
            <div className="rounded-[32px] border border-white/10 bg-white/5 p-8 backdrop-blur-2xl">
              {/* Top */}
              <div className="flex items-center justify-between border-b border-white/10 pb-6">
                <div>
                  <h3 className="text-2xl font-bold">Live Event Room</h3>
                  <p className="mt-1 text-gray-400">
                    Real-time interactions
                  </p>
                </div>

                <div className="rounded-full bg-green-400/20 px-4 py-2 text-sm text-green-300">
                  LIVE
                </div>
              </div>

              {/* Chat */}
              <div className="mt-8 space-y-4">
                {[
                  {
                    name: "Ali",
                    msg: "Welcome everyone to the event 🚀",
                  },
                  {
                    name: "Sarah",
                    msg: "The UI looks amazing!",
                  },
                  {
                    name: "John",
                    msg: "Real-time chat is working perfectly.",
                  },
                ].map((chat, index) => (
                  <div
                    key={index}
                    className="rounded-2xl border border-white/10 bg-black/30 p-4"
                  >
                    <p className="font-semibold text-blue-300">
                      {chat.name}
                    </p>

                    <p className="mt-1 text-gray-300">{chat.msg}</p>
                  </div>
                ))}
              </div>

              {/* Poll */}
              <div className="mt-8 rounded-2xl border border-white/10 bg-black/30 p-5">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-semibold">
                    Live Poll
                  </h4>

                  <span className="text-sm text-lime-300">
                    124 Votes
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <div className="mb-2 flex justify-between text-sm">
                      <span>React</span>
                      <span>78%</span>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-blue-500 to-purple-500"></div>
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex justify-between text-sm">
                      <span>Vue</span>
                      <span>22%</span>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-[22%] rounded-full bg-gradient-to-r from-lime-400 to-yellow-300"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Button */}
              <Button className="mt-8 h-14 w-full rounded-xl bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-lg font-semibold text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_35px_rgba(168,85,247,0.5)]">
                Join Live Event
                <ArrowRight className="ml-3 h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Animations */}
      <style>{`
        @keyframes float1 {
          0% {
            transform: translate(0px, 0px);
          }

          50% {
            transform: translate(120px, 80px);
          }

          100% {
            transform: translate(0px, 0px);
          }
        }

        @keyframes float2 {
          0% {
            transform: translate(0px, 0px);
          }

          50% {
            transform: translate(-150px, -100px);
          }

          100% {
            transform: translate(0px, 0px);
          }
        }

        @keyframes float3 {
          0% {
            transform: translate(0px, 0px);
          }

          50% {
            transform: translate(80px, -120px);
          }

          100% {
            transform: translate(0px, 0px);
          }
        }

        .animate-float1 {
          animation: float1 18s ease-in-out infinite;
        }

        .animate-float2 {
          animation: float2 22s ease-in-out infinite;
        }

        .animate-float3 {
          animation: float3 16s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}