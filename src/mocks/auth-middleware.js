import { HttpResponse } from "msw";

// token 格式: mock-token-<role>-<timestamp>
export function parseToken(request) {
  const auth = request.headers.get("Authorization");
  if (!auth || !auth.startsWith("Bearer ")) return null;
  const token = auth.slice("Bearer ".length);
  const match = /^mock-token-(admin|user)-\d+$/.exec(token);
  if (!match) return null;
  return { role: match[1], token };
}

export function unauthorized() {
  return HttpResponse.json({ message: "Unauthorized" }, { status: 401 });
}

export function forbidden() {
  return HttpResponse.json({ message: "Forbidden" }, { status: 403 });
}

export function requireAuth(request) {
  const session = parseToken(request);
  if (!session) return { error: unauthorized() };
  return { session };
}

export function requireAdmin(request) {
  const result = requireAuth(request);
  if (result.error) return result;
  if (result.session.role !== "admin") return { error: forbidden() };
  return result;
}
