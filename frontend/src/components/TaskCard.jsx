import { motion } from "framer-motion";
import {
  Calendar,
  Check,
  Clock,
  Pencil,
  RotateCcw,
  Trash2,
} from "lucide-react";

function formatDate(dateString) {
  if (!dateString) return "Just now";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Just now";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export default function TaskCard({
  task,
  isToggling,
  onToggleStatus,
  onEdit,
  onDelete,
}) {
  const isCompleted = task.status === "completed";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={`group relative flex flex-col justify-between gap-4 rounded-2xl border p-4 transition-all sm:flex-row sm:items-center ${
        isCompleted
          ? "border-white/[0.06] bg-[#0e1015]/80 hover:border-white/[0.11]"
          : "border-white/[0.08] bg-[#111218]/90 hover:border-indigo-500/30 hover:bg-[#13151d]"
      }`}
    >
      {/* Left section: Toggle + Details */}
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        <button
          type="button"
          onClick={() => onToggleStatus(task)}
          disabled={isToggling}
          aria-label={
            isCompleted ? "Mark task as pending" : "Mark task as completed"
          }
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
            isCompleted
              ? "border-indigo-500/60 bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30"
              : "border-zinc-600 bg-white/[0.02] text-transparent hover:border-indigo-400"
          }`}
        >
          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3
              className={`truncate text-sm font-medium sm:text-[15px] ${
                isCompleted ? "text-zinc-400 line-through" : "text-zinc-100"
              }`}
            >
              {task.title}
            </h3>

            {/* Status Badge */}
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                isCompleted
                  ? "border border-sky-500/20 bg-sky-500/10 text-sky-300"
                  : "border border-amber-500/20 bg-amber-500/10 text-amber-300"
              }`}
            >
              {isCompleted ? (
                <Check className="h-3 w-3" />
              ) : (
                <Clock className="h-3 w-3" />
              )}
              {isCompleted ? "Completed" : "Pending"}
            </span>
          </div>

          <p
            className={`mt-1.5 line-clamp-2 text-xs leading-relaxed sm:text-[13px] ${
              task.description ? "text-zinc-400" : "italic text-zinc-600"
            }`}
          >
            {task.description || "No description provided"}
          </p>

          <div className="mt-3 flex items-center gap-3 text-[11px] text-zinc-500">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-zinc-500" />
              Created {formatDate(task.created_at)}
            </span>
          </div>
        </div>
      </div>

      {/* Right section: Actions */}
      <div className="flex shrink-0 items-center justify-end gap-1.5 border-t border-white/[0.05] pt-3 sm:border-t-0 sm:pt-0">
        <button
          type="button"
          onClick={() => onToggleStatus(task)}
          disabled={isToggling}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 text-xs font-medium text-zinc-300 transition hover:border-white/[0.14] hover:bg-white/[0.07] hover:text-zinc-100 disabled:cursor-not-allowed disabled:opacity-50"
          title={isCompleted ? "Mark as pending" : "Mark as completed"}
        >
          {isCompleted ? (
            <>
              <RotateCcw className="h-3.5 w-3.5 text-zinc-400" />
              <span className="hidden md:inline">Mark Pending</span>
            </>
          ) : (
            <>
              <Check className="h-3.5 w-3.5 text-indigo-400" />
              <span className="hidden md:inline">Complete</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => onEdit(task)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-zinc-400 transition hover:border-white/[0.15] hover:bg-white/[0.08] hover:text-zinc-100"
          aria-label={`Edit ${task.title}`}
          title="Edit task"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => onDelete(task)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-zinc-400 transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400"
          aria-label={`Delete ${task.title}`}
          title="Delete task"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.div>
  );
}

