import axios from "axios";

const parseStoredUser = () => {
  const rawUser = localStorage.getItem("user");
  if (!rawUser) return null;

  try {
    return JSON.parse(rawUser);
  } catch {
    localStorage.removeItem("user");
    return null;
  }
};

const configuredBaseUrl = import.meta.env.VITE_API_URL?.trim();
const shouldUseMockApi =
  import.meta.env.VITE_USE_MOCK_API === "true" || !configuredBaseUrl;

const API = axios.create({
  baseURL: configuredBaseUrl || "",
});

if (shouldUseMockApi) {
  const { mockAdapter } = await import("./mockAdapter");
  API.defaults.adapter = mockAdapter;
}

API.interceptors.request.use((req) => {
  const user = parseStoredUser();
  if (user?.token) {
    req.headers.Authorization = `Bearer ${user.token}`;
  }
  return req;
});

export default API;
