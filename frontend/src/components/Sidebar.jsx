import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  LayoutDashboard,
  ListTodo,
  Settings,
  X,
} from "lucide-react";

function TaskflowLogo({ collapsed }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-sky-500 shadow-lg shadow-indigo-500/25">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5 text-white"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12l4.5 4.5L19 7" />
          <path d="M5 6h7" opacity="0.7" />
        </svg>
      </div>
      {!collapsed && (
        <div className="min-w-0">
          <span className="block truncate text-base font-semibold tracking-tight text-zinc-50">
            Taskflow
          </span>
          <span className="block truncate text-[11px] font-medium text-zinc-500">
            Workspace
          </span>
        </div>
      )}
    </div>
  );
}

export default function Sidebar({
  activeNav,
  onSelectNav,
  counts,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const navItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      count: null,
    },
    {
      id: "all",
      label: "All Tasks",
      icon: ListTodo,
      count: counts.total,
    },
    {
      id: "pending",
      label: "Pending",
      icon: Clock,
      count: counts.pending,
    },
    {
      id: "completed",
      label: "Completed",
      icon: CheckCircle2,
      count: counts.completed,
    },
  ];

  const renderNavContent = (isMobile = false) => {
    const isCollapsed = isMobile ? false : collapsed;

    return (
      <div className="flex h-full flex-col justify-between px-3 py-4">
        <div>
          {/* Header / Logo */}
          <div
            className={`mb-6 flex items-center ${
              isCollapsed ? "justify-center" : "justify-between px-1.5"
            }`}
          >
            <TaskflowLogo collapsed={isCollapsed} />
            {isMobile && (
              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/5 hover:text-zinc-100"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Primary Navigation */}
          {!isCollapsed && (
            <p className="mb-2 px-2.5 text-[11px] font-medium tracking-wider text-zinc-500 uppercase">
              Menu
            </p>
          )}
          <nav className="space-y-1" aria-label="Main Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectNav(item.id);
                    if (isMobile) onCloseMobile();
                  }}
                  title={isCollapsed ? item.label : undefined}
                  className={`group relative flex w-full items-center rounded-xl px-2.5 py-2.5 text-sm font-medium transition-all ${
                    isCollapsed ? "justify-center" : "justify-between"
                  } ${
                    isActive
                      ? "bg-white/[0.08] text-zinc-50 shadow-sm ring-1 ring-white/[0.1]"
                      : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        isActive
                          ? "text-indigo-400"
                          : "text-zinc-400 group-hover:text-zinc-200"
                      }`}
                    />
                    {!isCollapsed && <span>{item.label}</span>}
                  </div>

                  {!isCollapsed && item.count !== null && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums ${
                        isActive
                          ? "bg-indigo-500/20 text-indigo-300"
                          : "bg-white/[0.05] text-zinc-400"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Divider + Visual Settings Entry */}
          <div className="my-5 border-t border-white/[0.06]" />

          {!isCollapsed && (
            <p className="mb-2 px-2.5 text-[11px] font-medium tracking-wider text-zinc-500 uppercase">
              System
            </p>
          )}
          <div
            title={isCollapsed ? "Settings" : undefined}
            aria-disabled="true"
            className={`flex cursor-default items-center rounded-xl px-2.5 py-2.5 text-sm font-medium text-zinc-500 ${
              isCollapsed ? "justify-center" : "justify-between"
            }`}
          >
            <div className="flex items-center gap-3">
              <Settings className="h-4 w-4 shrink-0 text-zinc-500" />
              {!isCollapsed && <span>Settings</span>}
            </div>
            {!isCollapsed && (
              <span className="rounded-md border border-white/[0.06] bg-white/[0.03] px-1.5 py-0.5 text-[10px] text-zinc-500">
                Soon
              </span>
            )}
          </div>
        </div>

        {/* Footer / Collapse Toggle */}
        <div className="border-t border-white/[0.06] pt-3">
          {!isMobile && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-zinc-400 transition hover:bg-white/[0.05] hover:text-zinc-200 ${
                isCollapsed ? "justify-center" : ""
              }`}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isCollapsed ? (
                <ChevronRight className="h-4 w-4 shrink-0" />
              ) : (
                <>
                  <ChevronLeft className="h-4 w-4 shrink-0" />
                  <span>Collapse sidebar</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 76 : 256 }}
        transition={{ duration: 0.22, ease: "easeInOut" }}
        className="hidden shrink-0 border-r border-white/[0.07] bg-[#0c0d12]/95 backdrop-blur-xl lg:block"
      >
        <div className="sticky top-0 h-screen">{renderNavContent(false)}</div>
      </motion.aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.24, ease: "easeOut" }}
              className="relative z-10 h-full w-72 border-r border-white/[0.08] bg-[#0c0d12] shadow-2xl"
            >
              {renderNavContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

