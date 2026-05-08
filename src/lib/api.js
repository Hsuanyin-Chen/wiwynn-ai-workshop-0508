import { toast } from "sonner";
import { clearAuth, getToken } from "@/lib/auth-storage";

class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(path, { ...options, headers });

  if (response.status === 401) {
    clearAuth();
    toast.error("登入已逾期，請重新登入");
    if (window.location.pathname !== "/login") {
      window.location.replace("/login");
    }
    throw new ApiError("Unauthorized", 401, null);
  }

  if (!response.ok) {
    let data = null;
    try {
      data = await response.json();
    } catch {
      // 可能 body 為空
    }
    const message = data?.message || `Request failed (${response.status})`;
    throw new ApiError(message, response.status, data);
  }

  if (response.status === 204) return null;
  return response.json();
}

export { ApiError };
