import axios from "axios";

const normalizeApiBaseUrl = (value) => {
  if (!value) {
    return "/api";
  }

  const trimmed = value.replace(/\/+$/, "");
  return trimmed.endsWith("/api") ? trimmed : `${trimmed}/api`;
};

const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
});

const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  window.dispatchEvent(new Event("auth:logout"));
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  const isAuthRequest = config.url?.includes("/users/login/") ||
    config.url?.includes("/users/register/") ||
    config.url?.includes("/users/token/refresh/");

  if (token && !isAuthRequest) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

let refreshRequest = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const refreshToken = localStorage.getItem("refreshToken");
    const isAuthRequest =
      originalRequest?.url?.includes("/users/login/") ||
      originalRequest?.url?.includes("/users/register/") ||
      originalRequest?.url?.includes("/users/token/refresh/");

    if (
      error.response?.status !== 401 ||
      originalRequest?._retry ||
      isAuthRequest ||
      !refreshToken
    ) {
      if (error.response?.status === 401 && !isAuthRequest) {
        clearSession();
      }
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      refreshRequest ??= axios.post(
        `${API_BASE_URL}/users/token/refresh/`,
        { refresh: refreshToken }
      );

      const response = await refreshRequest;
      const accessToken = response.data.access;

      localStorage.setItem("token", accessToken);
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      clearSession();
      return Promise.reject(refreshError);
    } finally {
      refreshRequest = null;
    }
  }
);

export default api;
