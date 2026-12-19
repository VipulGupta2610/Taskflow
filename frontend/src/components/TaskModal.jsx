import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Clock, Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { parseApiError } from "../services/taskService";

function TaskModalContent({ task, onClose, onSubmit }) {
  const isEditing = Boolean(task);

  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [status, setStatus] = useState(task?.status ?? "pending");
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !submitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [submitting, onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setFieldErrors({ title: "Task title is required." });
      return;
    }
    if (trimmedTitle.length > 255) {
      setFieldErrors({ title: "Task title cannot exceed 255 characters." });
      return;
    }

    setFieldErrors({});
    setFormError("");
    setSubmitting(true);

    try {
      await onSubmit({
        title: trimmedTitle,
        description: description.trim() === "" ? null : description.trim(),
        status,
      });
      onClose();
    } catch (err) {
      const parsed = parseApiError(err, "Unable to save task. Please try again.");
      setFieldErrors(parsed.fieldErrors || {});
      if (!Object.keys(parsed.fieldErrors || {}).length || parsed.isNetworkError) {
        setFormError(parsed.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={() => !submitting && onClose()}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
      />

      {/* Modal Card */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-white/[0.1] bg-[#111218] shadow-2xl shadow-black/60"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-4">
          <div>
            <h2
              id="task-modal-title"
              className="text-base font-semibold text-zinc-50"
            >
              {isEditing ? "Edit Task" : "Create New Task"}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              {isEditing
                ? "Update task details and sync changes"
                : "Add a new task to your Taskflow workspace"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/[0.06] hover:text-zinc-100 disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5" noValidate>
          {formError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 p-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{formError}</span>
            </div>
          )}

          {/* Title */}
          <div>
            <label
              htmlFor="task-title"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Task Title <span className="text-rose-400">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (fieldErrors.title) {
                  setFieldErrors((prev) => ({ ...prev, title: undefined }));
                }
              }}
              placeholder="e.g., Finalize Q4 product roadmap"
              autoFocus
              disabled={submitting}
              className={`h-10 w-full rounded-xl border bg-white/[0.03] px-3.5 text-sm text-zinc-100 placeholder-zinc-500 transition outline-none focus:bg-white/[0.05] focus:ring-2 disabled:opacity-60 ${
                fieldErrors.title
                  ? "border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-white/[0.09] focus:border-indigo-500/60 focus:ring-indigo-500/20"
              }`}
            />
            {fieldErrors.title && (
              <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.title}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="task-description"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Description <span className="text-zinc-500">(optional)</span>
            </label>
            <textarea
              id="task-description"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (fieldErrors.description) {
                  setFieldErrors((prev) => ({ ...prev, description: undefined }));
                }
              }}
              placeholder="Add context, acceptance criteria, or notes..."
              disabled={submitting}
              className={`w-full resize-none rounded-xl border bg-white/[0.03] px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 transition outline-none focus:bg-white/[0.05] focus:ring-2 disabled:opacity-60 ${
                fieldErrors.description
                  ? "border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-white/[0.09] focus:border-indigo-500/60 focus:ring-indigo-500/20"
              }`}
            />
            {fieldErrors.description && (
              <p className="mt-1.5 text-xs text-rose-400">
                {fieldErrors.description}
              </p>
            )}
          </div>

          {/* Status */}
          <div>
            <span className="mb-1.5 block text-xs font-medium text-zinc-300">
              Status
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setStatus("pending")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                  status === "pending"
                    ? "border-amber-500/40 bg-amber-500/12 text-amber-200 ring-1 ring-amber-500/20"
                    : "border-white/[0.08] bg-white/[0.02] text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200"
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                Pending
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => setStatus("completed")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                  status === "completed"
                    ? "border-sky-500/40 bg-sky-500/12 text-sky-200 ring-1 ring-sky-500/20"
                    : "border-white/[0.08] bg-white/[0.02] text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200"
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Completed
              </button>
            </div>
            {fieldErrors.status && (
              <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.status}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-white/[0.07] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="h-9 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.07] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 text-xs font-medium text-white shadow-lg shadow-indigo-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {submitting
                ? isEditing
                  ? "Saving..."
                  : "Creating..."
                : isEditing
                ? "Save Changes"
                : "Create Task"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function TaskModal({ isOpen, task, onClose, onSubmit }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <TaskModalContent
          key={task?.id ?? "create"}
          task={task}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </AnimatePresence>
  );
}
