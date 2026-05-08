import { HttpResponse } from "msw";
import { users } from "@/mocks/db";

// token 格式: mock-token-<role>-<timestamp>
export function parseToken(request) {
  const auth = request.headers.get("Authorization");
  if (!auth || !auth.startsWith("Bearer ")) return null;
  const token = auth.slice("Bearer ".length);
  const match = /^mock-token-(admin|user)-\d+$/.exec(token);
  if (!match) return null;
  return { role: match[1], token };
}

// token 內僅含 role；MVP 以「同 role 第一位使用者」推導 actor。
export function getActorFromRequest(request) {
  const session = parseToken(request);
  if (!session) return null;
  const u = users.find((x) => x.role === session.role);
  if (!u) return null;
  return { actorId: u.id, actorName: u.name, actorRole: u.role };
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
