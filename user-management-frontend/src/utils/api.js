const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function apiRequest(url, options = {}) {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  let response = await fetch(`${API_URL}${url}`, { ...options, headers });

  // If expired, try refresh
  if (response.status === 401) {
    const refreshRes = await fetch(`${API_URL}/api/users/refresh`, {
      credentials: "include", // needed for cookies
    });

    if (refreshRes.ok) {
      const data = await refreshRes.json();
      localStorage.setItem("token", data.token); // store new access token

      // retry original request
      const retryHeaders = {
        ...headers,
        Authorization: `Bearer ${data.token}`,
      };

      response = await fetch(`${API_URL}${url}`, { ...options, headers: retryHeaders });
    } else {
      // Refresh failed → logout
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
  }

  return response;
}