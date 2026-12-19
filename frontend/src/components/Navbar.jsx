import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Loader2, LogOut, Menu, Plus, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PAGE_TITLES = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Track progress and manage your active tasks",
  },
  all: {
    title: "All Tasks",
    subtitle: "Complete list of tasks synced with your workspace",
  },
  pending: {
    title: "Pending Tasks",
    subtitle: "Items currently awaiting completion",
  },
  completed: {
    title: "Completed Tasks",
    subtitle: "Finished work and archived milestones",
  },
};

function getInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Navbar({
  activeNav,
  searchQuery,
  onSearchChange,
  onOpenCreateModal,
  onOpenMobileMenu,
  searchInputRef,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const menuRef = useRef(null);

  const meta = PAGE_TITLES[activeNav] || PAGE_TITLES.dashboard;
  const initials = getInitials(user?.name);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      navigate("/login", { replace: true });
    } finally {
      setLoggingOut(false);
      setMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#09090b]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Left: Mobile Menu + Page Title */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-zinc-300 transition hover:bg-white/[0.08] lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div>
            <h1 className="text-lg font-semibold tracking-tight text-zinc-50 sm:text-xl">
              {meta.title}
            </h1>
            <p className="hidden text-xs text-zinc-400 sm:block">
              {meta.subtitle}
            </p>
          </div>
        </div>

        {/* Right: Search + Add Task + Profile Dropdown */}
        <div className="flex flex-1 items-center justify-end gap-2.5 sm:flex-initial">
          {/* Search Input */}
          <div className="relative w-full max-w-[200px] sm:w-64 sm:max-w-none md:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tasks..."
              aria-label="Search tasks"
              className="h-9 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] pr-8 pl-9 text-sm text-zinc-100 placeholder-zinc-500 transition outline-none focus:border-indigo-500/50 focus:bg-white/[0.05] focus:ring-2 focus:ring-indigo-500/20"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-0.5 text-zinc-400 transition hover:text-zinc-200"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 sm:inline-block">
                /
              </kbd>
            )}
          </div>

          {/* Add Task Button */}
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-3.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/20 transition hover:brightness-110 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Task</span>
          </button>

          {/* User Profile Menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Open account menu"
              className="flex h-9 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-2.5 transition hover:border-white/[0.15] hover:bg-white/[0.06]"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-sky-400 text-[11px] font-semibold text-zinc-950">
                {initials}
              </div>
              <span className="hidden max-w-[110px] truncate text-xs font-medium text-zinc-200 md:inline">
                {user?.name || "Account"}
              </span>
              <ChevronDown
                className={`hidden h-3.5 w-3.5 text-zinc-400 transition-transform md:inline ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-white/[0.1] bg-[#12141c] p-1.5 shadow-2xl shadow-black/70 backdrop-blur-xl"
                >
                  <div className="border-b border-white/[0.07] px-3 py-2.5">
                    <p className="truncate text-xs font-semibold text-zinc-100">
                      {user?.name}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-zinc-400">
                      {user?.email}
                    </p>
                  </div>

                  <div className="pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/10 hover:text-rose-200 disabled:opacity-60"
                    >
                      {loggingOut ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <LogOut className="h-3.5 w-3.5" />
                      )}
                      <span>{loggingOut ? "Signing out..." : "Sign out"}</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
