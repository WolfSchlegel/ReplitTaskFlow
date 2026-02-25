async function request(url: string, options: RequestInit = {}) {
  const res = await fetch(url, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (res.status === 401) {
    if (!url.includes("/api/auth/me")) {
      window.location.href = "/login";
    }
    throw new Error("Unauthorized");
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const auth = {
  login: (email: string, password: string) =>
    request("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  register: (name: string, email: string, password: string) =>
    request("/api/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) }),
  guest: () => request("/api/auth/guest", { method: "POST" }),
  me: () => request("/api/auth/me"),
  logout: () => request("/api/auth/logout", { method: "POST" }),
  completeOnboarding: () => request("/api/auth/complete-onboarding", { method: "POST" }),
};

export const tasks = {
  list: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request("/api/tasks" + (qs ? "?" + qs : ""));
  },
  stats: () => request("/api/tasks/stats"),
  get: (id: number | string) => request("/api/tasks/" + id),
  create: (data: Record<string, unknown>) =>
    request("/api/tasks", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number | string, data: Record<string, unknown>) =>
    request("/api/tasks/" + id, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number | string) =>
    request("/api/tasks/" + id, { method: "DELETE" }),
  duplicate: (id: number | string) =>
    request("/api/tasks/" + id + "/duplicate", { method: "POST" }),
  archive: (id: number | string) =>
    request("/api/tasks/" + id + "/archive", { method: "POST" }),
  unarchive: (id: number | string) =>
    request("/api/tasks/" + id + "/unarchive", { method: "POST" }),
  importDemo: () => request("/api/tasks/import-demo", { method: "POST" }),
  bulkAction: (taskIds: number[], action: string, value?: string) =>
    request("/api/tasks/bulk-action", { method: "POST", body: JSON.stringify({ taskIds, action, value }) }),
};

export const categories = {
  list: () => request("/api/categories"),
  create: (data: Record<string, unknown>) =>
    request("/api/categories", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number | string, data: Record<string, unknown>) =>
    request("/api/categories/" + id, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number | string) =>
    request("/api/categories/" + id, { method: "DELETE" }),
  archive: (id: number | string) =>
    request("/api/categories/" + id + "/archive", { method: "POST" }),
  markAllDone: (id: number | string) =>
    request("/api/categories/" + id + "/mark-all-done", { method: "POST" }),
  changeStatus: (id: number | string, status: string) =>
    request("/api/categories/" + id + "/change-status", { method: "POST", body: JSON.stringify({ status }) }),
};

export const dashboard = {
  get: () => request("/api/dashboard"),
};

export const search = {
  query: (params: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    return request("/api/search?" + qs);
  },
};
