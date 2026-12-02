import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5001/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

let refreshPromise = null;

function isAuthEndpoint(url = "") {
  return (
    url.includes("/auth/login") ||
    url.includes("/auth/signup") ||
    url.includes("/auth/refresh")
  );
}

// Transparently refresh the short-lived access token once, then replay the
// original request. Concurrent 401s share a single refresh call.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;

    if (
      status === 401 &&
      original &&
      !original._retried &&
      !isAuthEndpoint(original.url)
    ) {
      original._retried = true;

      try {
        if (!refreshPromise) {
          refreshPromise = api.post("/auth/refresh").finally(() => {
            refreshPromise = null;
          });
        }

        await refreshPromise;

        return api(original);
      } catch {
        window.dispatchEvent(new Event("ticketflow:session-expired"));
      }
    }

    return Promise.reject(error);
  },
);

export function getErrorMessage(
  error,
  fallback = "Something went wrong. Please try again.",
) {
  return error?.response?.data?.message || error?.message || fallback;
}

export default api;
