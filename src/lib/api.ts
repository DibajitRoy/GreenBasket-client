
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("greenbasket_token")
      : null;

  // Prevent duplicate /api and normalize paths
  const cleanPath = path.startsWith("/api/")
    ? path.substring(4)
    : path.startsWith("/")
      ? path
      : `/${path}`;

  const response = await fetch(`${API_URL.replace(/\/$/, "")}${cleanPath}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      data.message || "The server could not complete your request",
      response.status
    );
  }

  return data as T;
}
