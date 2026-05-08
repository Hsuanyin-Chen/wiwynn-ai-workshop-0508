import { http, HttpResponse, delay } from "msw";
import { requireAuth } from "@/mocks/auth-middleware";
import { vehicles, generateId } from "@/mocks/db";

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
    vehicles.splice(idx, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];
