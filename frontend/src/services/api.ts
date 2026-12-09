const API_URL = "http://localhost:3001";

type Options = Omit<RequestInit, "headers"> & {
  headers?: Record<string, string>;
};

export default function api(path: string, options: Options = {}) {
  return fetch(`${API_URL}${path}`, {
    credentials: "include",
    ...options,
    headers: { "Content-Type": "application/json" },
    ...options.headers,
  });
}
