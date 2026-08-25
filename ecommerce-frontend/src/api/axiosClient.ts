import axios from "axios";
import { tokenStorage } from "../utils/tokenStorage";

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",

  headers: {
    "Content-Type": "application/json",
  },
});

// =====================================================
// REQUEST INTERCEPTOR
// =====================================================

axiosClient.interceptors.request.use(
  (config) => {

    const url = config.url || "";

    // =================================================
    // Public authentication endpoints
    //
    // These endpoints MUST NOT receive an old JWT.
    // =================================================

    const isAuthRequest =
      url === "/auth/login" ||
      url === "/auth/register";

    if (!isAuthRequest) {

      const token = tokenStorage.getToken();

      if (token) {
        config.headers.Authorization =
          `Bearer ${token}`;
      }

    }

    return config;
  },

  (error) => Promise.reject(error)
);

// =====================================================
// RESPONSE INTERCEPTOR
// =====================================================

axiosClient.interceptors.response.use(

  (response) => response,

  (error) => {

    // =================================================
    // Unauthorized
    // =================================================

    if (error.response?.status === 401) {

      tokenStorage.clear();

      if (
        window.location.pathname !== "/login"
      ) {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default axiosClient;