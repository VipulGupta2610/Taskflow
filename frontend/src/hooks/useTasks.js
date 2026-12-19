import { useCallback, useEffect, useMemo, useState } from "react";
import { parseApiError, taskService } from "../services/taskService";

export function useTasks(onNotify) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [togglingIds, setTogglingIds] = useState(() => new Set());

  const notify = useCallback(
    (type, title, description) => {
      if (onNotify) {
        onNotify({ type, title, description });
      }
    },
    [onNotify]
  );

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await taskService.getTasks();
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      const parsed = parseApiError(err, "Failed to load tasks from the server.");
      setError(parsed.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    taskService
      .getTasks()
      .then((data) => {
        if (active) {
          setTasks(Array.isArray(data) ? data : []);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          const parsed = parseApiError(err, "Failed to load tasks from the server.");
          setError(parsed.message);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const addTask = useCallback(
    async (payload) => {
      const res = await taskService.createTask(payload);
      const created = res?.data;
      if (created) {
        setTasks((prev) => [created, ...prev]);
      } else {
        await fetchTasks();
      }
      notify("success", "Task created", res?.message || "Your new task has been saved.");
      return created;
    },
    [fetchTasks, notify]
  );

  const editTask = useCallback(
    async (id, payload) => {
      const res = await taskService.updateTask(id, payload);
      const updated = res?.data;
      if (updated) {
        setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      }
      notify("success", "Task updated", res?.message || "Changes have been saved.");
      return updated;
    },
    [notify]
  );

  const toggleTaskStatus = useCallback(
    async (task) => {
      const nextStatus = task.status === "completed" ? "pending" : "completed";
      setTogglingIds((prev) => new Set(prev).add(task.id));
      try {
        const res = await taskService.updateTask(task.id, { status: nextStatus });
        const updated = res?.data;
        if (updated) {
          setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
        }
        notify(
          "success",
          nextStatus === "completed" ? "Task completed" : "Task reopened",
          `"${task.title}" marked as ${nextStatus}.`
        );
      } catch (err) {
        const parsed = parseApiError(err, "Failed to update task status.");
        notify("error", "Update failed", parsed.message);
      } finally {
        setTogglingIds((prev) => {
          const next = new Set(prev);
          next.delete(task.id);
          return next;
        });
      }
    },
    [notify]
  );

  const removeTask = useCallback(
    async (id) => {
      const res = await taskService.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      notify("success", "Task deleted", res?.message || "Task has been permanently removed.");
    },
    [notify]
  );

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "completed").length;
    const pending = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, pending, completionRate };
  }, [tasks]);

  return {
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
  };
}
