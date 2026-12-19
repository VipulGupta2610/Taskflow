import API from "./api";

/**
 * Extract a normalized error object from an Axios error response.
 * Supports Laravel 422 validation errors and network/server errors.
 */
export function parseApiError(error, fallbackMessage = "Something went wrong. Please try again.") {
  if (!error?.response) {
    return {
      message: "Unable to reach the Taskflow API server. Please ensure the Laravel backend is running.",
      fieldErrors: {},
      isNetworkError: true,
    };
  }

  const { status, data } = error.response;
  const fieldErrors = {};

  if (status === 422 && data?.errors) {
    for (const [field, messages] of Object.entries(data.errors)) {
      fieldErrors[field] = Array.isArray(messages) ? messages[0] : String(messages);
    }
  }

  return {
    message: data?.message || fallbackMessage,
    fieldErrors,
    isNetworkError: false,
    status,
  };
}

export const taskService = {
  async getTasks() {
    const response = await API.get("/tasks");
    return response.data?.data ?? [];
  },

  async createTask(payload) {
    const response = await API.post("/tasks", payload);
    return response.data;
  },

  async updateTask(id, payload) {
    const response = await API.put(`/tasks/${id}`, payload);
    return response.data;
  },

  async deleteTask(id) {
    const response = await API.delete(`/tasks/${id}`);
    return response.data;
  },
};

