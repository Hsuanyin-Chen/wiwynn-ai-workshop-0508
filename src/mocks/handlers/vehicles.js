import { http, HttpResponse, delay } from "msw";
import { requireAuth, getActorFromRequest } from "@/mocks/auth-middleware";
import { vehicles, generateId, appendActivityLog } from "@/mocks/db";

export const vehicleHandlers = [
  http.get("/api/vehicles", async ({ request }) => {
    const { error } = requireAuth(request);
    if (error) return error;
    await delay(250);
    return HttpResponse.json([...vehicles]);
  }),

  http.post("/api/vehicles", async ({ request }) => {
    const { error } = requireAuth(request);
    if (error) return error;
    const body = await request.json();
    await delay(250);
    const newItem = {
      id: generateId("v"),
      plate: body.plate,
      model: body.model,
      year: Number(body.year),
      status: body.status || "available",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    vehicles.push(newItem);
    const actor = getActorFromRequest(request);
    if (actor) {
      appendActivityLog({
        ...actor,
        action: "vehicle.create",
        targetType: "vehicle",
        targetId: newItem.id,
        targetLabel: newItem.plate,
      });
    }
    return HttpResponse.json(newItem, { status: 201 });
  }),

  http.put("/api/vehicles/:id", async ({ params, request }) => {
    const { error } = requireAuth(request);
    if (error) return error;
    const body = await request.json();
    const idx = vehicles.findIndex((v) => v.id === params.id);
    if (idx === -1) {
      return HttpResponse.json({ message: "Vehicle not found" }, { status: 404 });
    }
    await delay(250);
    vehicles[idx] = {
      ...vehicles[idx],
      plate: body.plate,
      model: body.model,
      year: Number(body.year),
      status: body.status,
    };
    const actor = getActorFromRequest(request);
    if (actor) {
      appendActivityLog({
        ...actor,
        action: "vehicle.update",
        targetType: "vehicle",
        targetId: vehicles[idx].id,
        targetLabel: vehicles[idx].plate,
      });
    }
    return HttpResponse.json(vehicles[idx]);
  }),

  http.delete("/api/vehicles/:id", async ({ params, request }) => {
    const { error } = requireAuth(request);
    if (error) return error;
    const idx = vehicles.findIndex((v) => v.id === params.id);
    if (idx === -1) {
      return HttpResponse.json({ message: "Vehicle not found" }, { status: 404 });
    }
    await delay(250);
    const removed = vehicles[idx];
    vehicles.splice(idx, 1);
    const actor = getActorFromRequest(request);
    if (actor) {
      appendActivityLog({
        ...actor,
        action: "vehicle.delete",
        targetType: "vehicle",
        targetId: removed.id,
        targetLabel: removed.plate,
      });
    }
    return new HttpResponse(null, { status: 204 });
  }),
];
