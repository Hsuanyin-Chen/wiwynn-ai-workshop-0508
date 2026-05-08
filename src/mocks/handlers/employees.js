import { http, HttpResponse, delay } from "msw";
import { requireAdmin } from "@/mocks/auth-middleware";
import { employees, generateId } from "@/mocks/db";

export const employeeHandlers = [
  http.get("/api/employees", async ({ request }) => {
    const { error } = requireAdmin(request);
    if (error) return error;
    await delay(250);
    return HttpResponse.json([...employees]);
  }),

  http.post("/api/employees", async ({ request }) => {
    const { error } = requireAdmin(request);
    if (error) return error;
    const body = await request.json();
    await delay(250);
    const newItem = {
      id: generateId("e"),
      empNo: body.empNo,
      name: body.name,
      department: body.department,
      title: body.title,
      email: body.email,
    };
    employees.push(newItem);
    return HttpResponse.json(newItem, { status: 201 });
  }),

  http.put("/api/employees/:id", async ({ params, request }) => {
    const { error } = requireAdmin(request);
    if (error) return error;
    const body = await request.json();
    const idx = employees.findIndex((e) => e.id === params.id);
    if (idx === -1) {
      return HttpResponse.json({ message: "Employee not found" }, { status: 404 });
    }
    await delay(250);
    employees[idx] = {
      ...employees[idx],
      empNo: body.empNo,
      name: body.name,
      department: body.department,
      title: body.title,
      email: body.email,
    };
    return HttpResponse.json(employees[idx]);
  }),

  http.delete("/api/employees/:id", async ({ params, request }) => {
    const { error } = requireAdmin(request);
    if (error) return error;
    const idx = employees.findIndex((e) => e.id === params.id);
    if (idx === -1) {
      return HttpResponse.json({ message: "Employee not found" }, { status: 404 });
    }
    await delay(250);
    employees.splice(idx, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];
