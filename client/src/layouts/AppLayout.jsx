import { Link, NavLink, Outlet } from "react-router-dom";
import {
  BookOpen,
  Bot,
  Briefcase,
  Compass,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Shield,
  Sun,
  User,
  X
} from "lucide-react";
import { useState } from "react";
import { Button } from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { confirmAction } from "../utils/confirmAction";

const nav = [
  { to: "/", label: "Home", icon: Home },
  { to: "/topics", label: "Explore", icon: Compass },
  { to: "/ai-search", label: "AI Search", icon: Bot },
  { to: "/resources", label: "Resources", icon: Briefcase },
  { to: "/about", label: "About", icon: BookOpen },
  { to: "/contact", label: "Contact", icon: User, userOnly: true }
];

const linkClass = ({ isActive }) =>
  `flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition ${
    isActive
      ? "bg-teal-50 text-primary dark:bg-teal-950 dark:text-teal-100"
      : "text-zinc-600 hover:bg-stone-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
  }`;

export const AppLayout = () => {
  const { user, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    if (!confirmAction("Are you sure you want to logout?")) return;
    logout();
  };

  const navContent = (
    <>
      {nav.filter((item) => !item.userOnly || user?.role !== "admin").map((item) => (
        <NavLink key={item.to} to={item.to} className={linkClass} onClick={() => setOpen(false)}>
          <item.icon className="h-4 w-4" />
          {item.label}
        </NavLink>
      ))}
      {user && (
        <NavLink to="/dashboard" className={linkClass} onClick={() => setOpen(false)}>
          <LayoutDashboard className="h-4 w-4" />
          Dashboard
        </NavLink>
      )}
      {user?.role === "admin" && (
        <NavLink to="/admin" className={linkClass} onClick={() => setOpen(false)}>
          <Shield className="h-4 w-4" />
          Admin
        </NavLink>
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-surface text-zinc-950 dark:bg-[#090f0f] dark:text-white">
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/86 backdrop-blur dark:border-zinc-800 dark:bg-[#090f0f]/88">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-black">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-white">
              <Compass className="h-5 w-5" />
            </span>
            <span>Startup Navigator</span>
          </Link>
          <nav className="hidden items-center gap-1 lg:flex">{navContent}</nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" className="px-2" onClick={toggleTheme} aria-label="Toggle theme">
              {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            {user ? (
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            ) : (
              <Link to="/login">
                <Button>Login</Button>
              </Link>
            )}
            <Button variant="ghost" className="px-2 lg:hidden" onClick={() => setOpen((current) => !current)} aria-label="Open menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
        {open && <nav className="grid gap-1 border-t border-slate-200 px-4 py-3 dark:border-slate-800 lg:hidden">{navContent}</nav>}
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
};
