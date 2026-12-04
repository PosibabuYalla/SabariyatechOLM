import axios from "axios";
import { useAuthStore } from "../store/auth.store";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

api.interceptors.request.use(config => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing = null;

api.interceptors.response.use(
  r => r,
  async err => {
    const orig = err.config;
    if (err.response?.status === 401 && !orig._retry) {
      orig._retry = true;
      try {
        if (!refreshing) refreshing = api.post("/auth/refresh").finally(() => { refreshing = null; });
        const { data } = await refreshing;
        useAuthStore.getState().setAccessToken(data.data.accessToken);
        orig.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return api(orig);
      } catch {
        useAuthStore.getState().logout();
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

export default api;

// helpers
export const get    = (url, params) => api.get(url, { params }).then(r => r.data.data);
export const post   = (url, data)   => api.post(url, data).then(r => r.data.data);
export const put    = (url, data)   => api.put(url, data).then(r => r.data.data);
export const patch  = (url, data)   => api.patch(url, data).then(r => r.data.data);
export const del    = (url)         => api.delete(url).then(r => r.data.data);
