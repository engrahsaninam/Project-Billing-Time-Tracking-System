import { getToken } from "./auth";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:4010";

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string | null;
};

export const apiFetch = async <T>(
  path: string,
  { method = "GET", body, token }: RequestOptions = {}
): Promise<T> => {
  const authToken = token ?? getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    let message = errorBody?.detail || errorBody?.message || "Request failed";
    if (Array.isArray(message)) {
      message = message
        .map((item) => item?.msg || item?.message || JSON.stringify(item))
        .join(", ");
    }
    if (typeof message !== "string") {
      message = JSON.stringify(message);
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return {} as T;
  }
  return response.json();
};
