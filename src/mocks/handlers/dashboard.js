import { http, HttpResponse, delay } from "msw";
import { requireAuth } from "@/mocks/auth-middleware";
import {
  employees,
  vehicles,
  getMonthlyAdded,
  getStatusDistribution,
} from "@/mocks/db";

export const dashboardHandlers = [
  http.get("/api/dashboard/stats", async ({ request }) => {
    const { error } = requireAuth(request);
    if (error) return error;
    await delay(400);
    return HttpResponse.json({
      totalVehicles: vehicles.length,
      available: vehicles.filter((v) => v.status === "available").length,
      inMaintenance: vehicles.filter((v) => v.status === "maintenance").length,
      totalEmployees: employees.length,
    });
  }),

  http.get("/api/dashboard/charts", async ({ request }) => {
    const { error } = requireAuth(request);
    if (error) return error;
    await delay(500);
    return HttpResponse.json({
      monthlyAdded: getMonthlyAdded(),
      statusDistribution: getStatusDistribution(),
    });
  }),
];
