import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api"
});

api.interceptors.request.use((config) => {
  const raw = localStorage.getItem("eims_auth");
  const parsed = raw ? JSON.parse(raw) : null;

  if (parsed?.token) {
    config.headers.Authorization = `Bearer ${parsed.token}`;
  }

  return config;
});

export default api;
