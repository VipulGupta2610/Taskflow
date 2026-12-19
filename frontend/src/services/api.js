import axios from "axios";

function resolveBackendOrigin() {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl && typeof envUrl === "string" && envUrl.trim() !== "") {
    return envUrl.trim().replace(/\/+$/, "");
  }

  if (typeof window !== "undefined") {
    const { hostname } = window.location;
    if (hostname.endsWith(".onrender.com")) {
      return "https://taskflow-backend-1usn.onrender.com";
    }
    if (hostname === "127.0.0.1") {
      return "http://127.0.0.1:8000";
    }
  }

  return "http://localhost:8000";
}

export const BACKEND_ORIGIN = resolveBackendOrigin();

const API = axios.create({
  baseURL: `${BACKEND_ORIGIN}/api`,
  timeout: 45000,
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

export async function initCsrfCookie() {
  await axios.get(`${BACKEND_ORIGIN}/sanctum/csrf-cookie`, {
    timeout: 45000,
    withCredentials: true,
    withXSRFToken: true,
    headers: {
      Accept: "application/json",
    },
  });
}

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";
    const isAuthCheck = url.endsWith("/user");

    if (status === 401 && !isAuthCheck && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

export default API;
