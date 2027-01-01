const BLOCKED_NEXT = new Set(["/login", "/agent", "/signup"]);

export function safeNextPath(value: string | null | undefined, fallback: string): string {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  const path = value.split("?")[0] || fallback;
  if (BLOCKED_NEXT.has(path)) return fallback;
  return value;
}

export function loginPath(nextPath?: string): string {
  if (!nextPath) return "/agent";
  return `/agent?next=${encodeURIComponent(nextPath)}`;
}

export function homePathForRole(role?: string): string {
  return role === "master" || role === "agent" || role === "sub-master"
    ? "/bajaj/registration"
    : "/buy";
}
