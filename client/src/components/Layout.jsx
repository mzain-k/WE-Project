import {
  NavLink,
  Outlet,
} from "react-router-dom";
import {
  House,
  Plus,
  CalendarCheck,
  User,
  Shield,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Layout = () => {
  const { user } = useAuth();

  const links = [
    {
      to: "/",
      label: "Home",
      short: "Home",
      icon: House,
      end: true,
    },
    {
      to: "/new-booking",
      label: "New booking",
      short: "New",
      icon: Plus,
      highlight: true,
    },
    {
      to: "/my-matches",
      label: "My matches",
      short: "Matches",
      icon: CalendarCheck,
    },
    {
      to: "/profile",
      label: "Profile",
      short: "Profile",
      icon: User,
    },
  ];

  if (user.role === "admin") {
    links.push({
      to: "/admin",
      label: "Admin",
      short: "Admin",
      icon: Shield,
    });
  }

  return (
    <div className="min-h-screen">
      <header className="hidden md:block bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <span className="font-display text-3xl tracking-wide text-green-700">
            Futsal Hub
          </span>

          <nav className="flex gap-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-xl text-sm font-medium ${
                    isActive
                      ? "bg-green-600 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="pb-24 md:pb-8">
        <Outlet />
      </main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-10 bg-white border-t border-slate-200 flex justify-around px-2 pt-2 pb-3">
        {links.map((link) => {
          const Icon = link.icon;

          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 min-w-14 text-[11px] ${
                  isActive ? "text-green-700" : "text-slate-500"
                }`
              }
            >
              <span
                className={`flex items-center justify-center w-11 h-8 rounded-full ${
                  link.highlight ? "bg-green-600 text-white" : ""
                }`}
              >
                <Icon size={20} />
              </span>
              {link.short}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};

export default Layout;