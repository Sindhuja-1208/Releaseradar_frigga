const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.token
        ? { Authorization: `Bearer ${options.token}` }
        : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong");
  }

  return data;
}

export const api = {
  register: (email, password) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  login: (email, password) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  me: (token) =>
    request("/auth/me", { token }),

  getReleases: (token, filters = {}) => {
    const params = new URLSearchParams();

    if (filters.status) params.set("status", filters.status);
    if (filters.search) params.set("search", filters.search);

    const query = params.toString();

    return request(`/releases${query ? `?${query}` : ""}`, { token });
  },

  createRelease: (token, release) =>
    request("/releases", {
      method: "POST",
      token,
      body: JSON.stringify(release),
    }),

  updateRelease: (token, id, release) =>
    request(`/releases/${id}`, {
      method: "PUT",
      token,
      body: JSON.stringify(release),
    }),

  deleteRelease: (token, id) =>
    request(`/releases/${id}`, {
      method: "DELETE",
      token,
    }),
};