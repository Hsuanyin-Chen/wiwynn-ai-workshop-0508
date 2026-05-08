import { http, HttpResponse, delay } from "msw";
import { requireAdmin } from "@/mocks/auth-middleware";
import { activityLogs } from "@/mocks/db";

export const activityLogHandlers = [
  http.get("/api/activity-logs", async ({ request }) => {
    const { error } = requireAdmin(request);
    if (error) return error;

    const url = new URL(request.url);
    const type = url.searchParams.get("type") || "";
    const actorId = url.searchParams.get("actorId") || "";
    const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
    const pageSize = Math.max(
      1,
      Math.min(100, Number(url.searchParams.get("pageSize")) || 20),
    );

    let filtered = activityLogs;
    if (type) filtered = filtered.filter((l) => l.action === type);
    if (actorId) filtered = filtered.filter((l) => l.actorId === actorId);

    // activityLogs 已維護新→舊；保險起見再排一次
    const sorted = [...filtered].sort((a, b) =>
      a.timestamp < b.timestamp ? 1 : a.timestamp > b.timestamp ? -1 : 0,
    );

    const total = sorted.length;
    const start = (page - 1) * pageSize;
    const items = sorted.slice(start, start + pageSize);

    await delay(200);
    return HttpResponse.json({ items, total, page, pageSize });
  }),
];
