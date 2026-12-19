import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  Inbox,
  ListTodo,
  Plus,
  RefreshCw,
  SearchX,
  TrendingUp,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ConfirmDialog from "../components/ConfirmDialog";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { StatsSkeleton, TaskListSkeleton } from "../components/SkeletonLoader";
import StatsCard from "../components/StatsCard";
import TaskCard from "../components/TaskCard";
import TaskModal from "../components/TaskModal";
import ToastContainer from "../components/ToastContainer";
import { useTasks } from "../hooks/useTasks";
import { parseApiError } from "../services/taskService";

export default function Dashboard() {
  const [activeNav, setActiveNav] = useState("dashboard");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [toasts, setToasts] = useState([]);

  const searchInputRef = useRef(null);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ type = "success", title, description }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4000);
    },
    [dismissToast]
  );

  const {
    tasks,
    stats,
    loading,
    error,
    togglingIds,
    fetchTasks,
    addTask,
    editTask,
    toggleTaskStatus,
    removeTask,
  } = useTasks(addToast);

  // Focus search on "/" key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(
          document.activeElement?.tagName
        )
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSelectNav = useCallback((navId) => {
    setActiveNav(navId);
    if (navId === "pending") {
      setStatusFilter("pending");
    } else if (navId === "completed") {
      setStatusFilter("completed");
    } else {
      setStatusFilter("all");
    }
  }, []);

  const handleFilterChange = useCallback((filter) => {
    setStatusFilter(filter);
    setActiveNav((prev) => (prev === "dashboard" ? "dashboard" : filter));
  }, []);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tasks
      .filter((task) => {
        if (statusFilter !== "all" && task.status !== statusFilter) {
          return false;
        }
        if (!query) return true;
        const titleMatch = task.title?.toLowerCase().includes(query);
        const descMatch = task.description?.toLowerCase().includes(query);
        return titleMatch || descMatch;
      })
      .sort((a, b) => {
        const timeA = new Date(a.created_at || 0).getTime();
        const timeB = new Date(b.created_at || 0).getTime();
        if (timeA !== timeB) {
          return sortOrder === "newest" ? timeB - timeA : timeA - timeB;
        }
        return sortOrder === "newest" ? b.id - a.id : a.id - b.id;
      });
  }, [tasks, statusFilter, searchQuery, sortOrder]);

  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const handleTaskModalSubmit = async (payload) => {
    if (editingTask) {
      await editTask(editingTask.id, payload);
    } else {
      await addTask(payload);
    }
  };

  const handleConfirmDelete = async (id) => {
    try {
      await removeTask(id);
    } catch (err) {
      const parsed = parseApiError(err, "Failed to delete task.");
      addToast({
        type: "error",
        title: "Delete failed",
        description: parsed.message,
      });
      throw err;
    }
  };

  const filterTabs = [
    { id: "all", label: "All", count: stats.total },
    { id: "pending", label: "Pending", count: stats.pending },
    { id: "completed", label: "Completed", count: stats.completed },
  ];

  const hasActiveFilters = statusFilter !== "all" || searchQuery.trim() !== "";

  return (
    <div className="relative flex min-h-screen bg-[#09090b] text-zinc-100">
      {/* Subtle ambient background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/3 h-96 w-96 rounded-full bg-indigo-600/[0.07] blur-[120px]" />
        <div className="absolute right-1/4 bottom-0 h-80 w-80 rounded-full bg-violet-600/[0.05] blur-[120px]" />
      </div>

      {/* Sidebar */}
      <Sidebar
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        counts={stats}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="relative flex min-w-0 flex-1 flex-col">
        <Navbar
          activeNav={activeNav}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenCreateModal={handleOpenCreateModal}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          searchInputRef={searchInputRef}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {/* Error Banner when Laravel API fails */}
          {error && !loading && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-rose-500/25 bg-rose-500/[0.08] p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-rose-100">
                    Connection Error
                  </h2>
                  <p className="mt-0.5 text-xs text-rose-200/80">{error}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={fetchTasks}
                className="inline-flex h-9 shrink-0 items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/15 px-3.5 text-xs font-medium text-rose-100 transition hover:bg-rose-500/25"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </motion.div>
          )}

          {/* Dashboard Statistics */}
          {activeNav === "dashboard" && (
            <section aria-label="Task statistics" className="mb-8">
              {loading ? (
                <StatsSkeleton />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <StatsCard
                    index={0}
                    title="Total Tasks"
                    value={stats.total}
                    subtitle="Synced with Laravel API"
                    icon={ListTodo}
                    accent="indigo"
                  />
                  <StatsCard
                    index={1}
                    title="Completed"
                    value={stats.completed}
                    subtitle={`${stats.completed} task${
                      stats.completed === 1 ? "" : "s"
                    } finished`}
                    icon={CheckCircle2}
                    accent="sky"
                  />
                  <StatsCard
                    index={2}
                    title="Pending"
                    value={stats.pending}
                    subtitle={`${stats.pending} task${
                      stats.pending === 1 ? "" : "s"
                    } remaining`}
                    icon={Clock}
                    accent="amber"
                  />
                  <StatsCard
                    index={3}
                    title="Completion Rate"
                    value={`${stats.completionRate}%`}
                    subtitle={
                      stats.total > 0
                        ? `${stats.completed} of ${stats.total} completed`
                        : "No tasks recorded yet"
                    }
                    icon={TrendingUp}
                    accent="violet"
                    progress={stats.completionRate}
                  />
                </div>
              )}
            </section>
          )}

          {/* Task List Section */}
          <section aria-label="Task list">
            {/* Filter & Sort Toolbar */}
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              {/* Filter Tabs */}
              <div className="inline-flex items-center gap-1 self-start rounded-xl border border-white/[0.08] bg-[#111218] p-1">
                {filterTabs.map((tab) => {
                  const isActive = statusFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleFilterChange(tab.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                        isActive
                          ? "bg-white/[0.1] text-zinc-50 shadow-sm"
                          : "text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[10px] tabular-nums ${
                          isActive
                            ? "bg-indigo-500/25 text-indigo-200"
                            : "bg-white/[0.05] text-zinc-500"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Right Controls: Sort + Refresh */}
              <div className="flex items-center gap-2">
                <div className="relative inline-flex items-center">
                  <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-400" />
                  <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    aria-label="Sort tasks"
                    className="h-9 cursor-pointer appearance-none rounded-xl border border-white/[0.08] bg-[#111218] pr-8 pl-8 text-xs font-medium text-zinc-300 transition outline-none hover:border-white/[0.15] focus:border-indigo-500/50"
                  >
                    <option value="newest" className="bg-[#111218]">
                      Newest first
                    </option>
                    <option value="oldest" className="bg-[#111218]">
                      Oldest first
                    </option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={fetchTasks}
                  disabled={loading}
                  title="Refresh tasks"
                  aria-label="Refresh tasks"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-[#111218] text-zinc-400 transition hover:border-white/[0.15] hover:text-zinc-100 disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                  />
                </button>
              </div>
            </div>

            {/* Content States: Loading / Error Empty / Empty / Task Cards */}
            {loading ? (
              <TaskListSkeleton count={5} />
            ) : filteredTasks.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.1] bg-[#111218]/50 px-6 py-16 text-center"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-zinc-400">
                  {hasActiveFilters ? (
                    <SearchX className="h-6 w-6 text-zinc-400" />
                  ) : (
                    <Inbox className="h-6 w-6 text-indigo-400" />
                  )}
                </div>

                <h3 className="mt-4 text-base font-semibold text-zinc-100">
                  {hasActiveFilters ? "No matching tasks" : "No tasks yet"}
                </h3>
                <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-zinc-400">
                  {hasActiveFilters
                    ? "Try adjusting your search query or status filter to find what you're looking for."
                    : "Create your first task to start organizing your workflow with Taskflow."}
                </p>

                <div className="mt-5 flex items-center gap-2.5">
                  {hasActiveFilters ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        handleFilterChange("all");
                      }}
                      className="inline-flex h-9 items-center rounded-xl border border-white/[0.1] bg-white/[0.05] px-4 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.09]"
                    >
                      Clear filters
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleOpenCreateModal}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 text-xs font-medium text-white shadow-lg shadow-indigo-500/20 transition hover:brightness-110"
                    >
                      <Plus className="h-4 w-4" />
                      Create Task
                    </button>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {filteredTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      isToggling={togglingIds.has(task.id)}
                      onToggleStatus={toggleTaskStatus}
                      onEdit={handleOpenEditModal}
                      onDelete={setDeletingTask}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Create / Edit Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        task={editingTask}
        onClose={() => setIsTaskModalOpen(false)}
        onSubmit={handleTaskModalSubmit}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deletingTask)}
        task={deletingTask}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

