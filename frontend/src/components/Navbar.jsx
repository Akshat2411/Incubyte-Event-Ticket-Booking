
import { NavLink } from "react-router-dom";
import {
  Ticket,
  CalendarDays,
  LogOut,
  ShieldCheck,
  UserCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Navbar() {

  const { user, isAdmin, logout } = useAuth();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 px-4 py-2 rounded-lg transition ${
      isActive
        ? "bg-violet-600 text-white"
        : "text-slate-400 hover:text-white hover:bg-slate-800"
    }`;

  return (
    <nav className="bg-[#111728] border-b border-slate-800 sticky top-0 z-50">

      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">

        <NavLink to="/" className="flex items-center gap-3">

          <div className="bg-violet-600 p-2 rounded-xl">
            <Ticket size={25} />
          </div>

          <span className="text-2xl font-bold text-white">
            Event<span className="text-violet-400">Hub</span>
          </span>

        </NavLink>

        <div className="flex flex-wrap items-center gap-2">

          <NavLink to="/" end className={linkClass}>
            <CalendarDays size={18} />
            Explore Events
          </NavLink>

          <NavLink to="/bookings" className={linkClass}>
            <Ticket size={18} />
            My Bookings
          </NavLink>

          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              <ShieldCheck size={18} />
              Admin
            </NavLink>
          )}

        </div>

        <div className="flex items-center gap-4">

          <div className="flex items-center gap-2">
            <UserCircle className="text-violet-400" />

            <span className="text-sm text-white">
              {user?.name}
            </span>
          </div>

          <button
            onClick={logout}
            className="flex items-center gap-2 text-slate-400 hover:text-red-400"
          >
            <LogOut size={18} />
            Logout
          </button>

        </div>

      </div>

    </nav>
  );
}
