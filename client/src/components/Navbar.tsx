import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-sm bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center">
            <span className="text-2xl font-bold">
              <span className="bg-gradient-to-r from-lime-400 to-green-500 bg-clip-text text-transparent">Event</span>
              <span className="text-white">Sphere</span>
            </span>
          </Link>

          <div className="flex gap-4 items-center">
            <Link to="/events" className="px-4 py-2 text-gray-300 hover:text-white transition-colors font-medium text-sm">
              Events
            </Link>
            {user ? (
              <>
                <Link to="/dashboard" className="px-4 py-2 text-gray-300 hover:text-white transition-colors font-medium text-sm">
                  Dashboard
                </Link>
                <button onClick={logout}
                  className="px-5 py-2 border border-white/20 text-gray-300 rounded-lg hover:border-red-500/40 hover:text-red-400 transition-all text-sm">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/signup" className="px-5 py-2 text-white hover:text-blue-400 transition-colors font-medium text-sm">
                  Sign Up
                </Link>
                <Link to="/login"
                  className="px-5 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg hover:shadow-blue-500/50 transition-all font-medium text-sm">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
