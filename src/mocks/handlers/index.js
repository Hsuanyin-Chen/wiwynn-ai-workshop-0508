import { authHandlers } from "./auth";
import { dashboardHandlers } from "./dashboard";
import { vehicleHandlers } from "./vehicles";
import { employeeHandlers } from "./employees";

export const handlers = [
  ...authHandlers,
  ...dashboardHandlers,
  ...vehicleHandlers,
  ...employeeHandlers,
];
