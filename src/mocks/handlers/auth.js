import { http, HttpResponse, delay } from "msw";
import { users } from "@/mocks/db";

export const authHandlers = [
  http.post("/api/auth/login", async ({ request }) => {
    await delay(300);
    const body = await request.json();
    const { username, password } = body || {};
    const found = users.find(
      (u) => u.username === username && u.password === password,
    );
    if (!found) {
      return HttpResponse.json(
        { message: "帳號或密碼錯誤" },
        { status: 401 },
      );
    }
    const token = `mock-token-${found.role}-${Date.now()}`;
    return HttpResponse.json({
      token,
      user: { id: found.id, name: found.name, username: found.username, role: found.role },
    });
  }),

  http.post("/api/auth/logout", async () => {
    await delay(150);
    return new HttpResponse(null, { status: 204 });
  }),
];
