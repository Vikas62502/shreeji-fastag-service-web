export function extractApiError(error: unknown): string {
  if (typeof error === "string") return error;
  if (error && typeof error === "object") {
    const data = error as {
      message?: string;
      msg?: string;
      error?: { errorDesc?: string; msg?: string } | string;
    };
    if (typeof data.error === "string") return data.error;
    return (
      data.error?.errorDesc ||
      data.error?.msg ||
      data.message ||
      data.msg ||
      "Something went wrong"
    );
  }
  return "Something went wrong";
}

export async function apiFetch<T = unknown>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`/api/backend${path}`, {
    ...init,
    headers,
    credentials: "include",
  });

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    throw data ?? { message: `Request failed (${response.status})` };
  }

  return data as T;
}
