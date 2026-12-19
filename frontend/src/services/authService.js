import API, { initCsrfCookie } from "./api";

export const authService = {
  async register(payload) {
    await initCsrfCookie();
    const response = await API.post("/register", payload);
    return response.data;
  },

  async login(payload) {
    await initCsrfCookie();
    const response = await API.post("/login", payload);
    return response.data;
  },

  async getUser() {
    const response = await API.get("/user");
    return response.data?.data?.user ?? null;
  },

  async logout() {
    await initCsrfCookie();
    const response = await API.post("/logout");
    return response.data;
  },

  async forgotPassword(email) {
    await initCsrfCookie();
    const response = await API.post("/forgot-password", { email });
    return response.data;
  },
};

