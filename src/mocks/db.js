// 內存資料庫 - 重新整理頁面後會重置
let _id = 0;
const nextId = (prefix) => `${prefix}-${(++_id).toString().padStart(4, "0")}`;

export const users = [
  { id: "u-1", username: "admin", password: "admin123", name: "系統管理員", role: "admin" },
  { id: "u-2", username: "user", password: "user123", name: "一般使用者", role: "user" },
];

export const vehicles = [
  { id: nextId("v"), plate: "ABC-1234", model: "Toyota Camry", year: 2022, status: "available", createdAt: "2024-01-15" },
  { id: nextId("v"), plate: "XYZ-5678", model: "Honda CR-V", year: 2023, status: "in_use", createdAt: "2024-02-20" },
  { id: nextId("v"), plate: "DEF-9012", model: "Ford Ranger", year: 2021, status: "maintenance", createdAt: "2024-03-10" },
  { id: nextId("v"), plate: "GHI-3456", model: "Tesla Model 3", year: 2024, status: "available", createdAt: "2024-04-05" },
  { id: nextId("v"), plate: "JKL-7890", model: "Nissan Sentra", year: 2020, status: "in_use", createdAt: "2024-05-18" },
];

export const employees = [
  { id: nextId("e"), empNo: "EMP001", name: "王大明", department: "資訊部", title: "工程師", email: "ming.wang@example.com" },
  { id: nextId("e"), empNo: "EMP002", name: "李小華", department: "業務部", title: "業務專員", email: "hua.li@example.com" },
  { id: nextId("e"), empNo: "EMP003", name: "陳美玲", department: "人資部", title: "人資經理", email: "ling.chen@example.com" },
  { id: nextId("e"), empNo: "EMP004", name: "張志強", department: "財務部", title: "會計", email: "qiang.zhang@example.com" },
  { id: nextId("e"), empNo: "EMP005", name: "林雅婷", department: "資訊部", title: "資深工程師", email: "ting.lin@example.com" },
];

export const generateId = nextId;

// 活動紀錄：以 unshift 維持新→舊順序，重整即重置
const SEED_NOW = Date.now();
const seedAt = (minutesAgo) =>
  new Date(SEED_NOW - minutesAgo * 60_000).toISOString();

export const activityLogs = [
  {
    id: "log-seed-3",
    timestamp: seedAt(2),
    actorId: "u-1",
    actorName: "系統管理員",
    actorRole: "admin",
    action: "vehicle.create",
    targetType: "vehicle",
    targetId: "v-0006",
    targetLabel: "MNO-1111",
  },
  {
    id: "log-seed-2",
    timestamp: seedAt(15),
    actorId: "u-2",
    actorName: "一般使用者",
    actorRole: "user",
    action: "auth.login",
    targetType: "auth",
    targetId: null,
    targetLabel: null,
  },
  {
    id: "log-seed-1",
    timestamp: seedAt(60),
    actorId: "u-1",
    actorName: "系統管理員",
    actorRole: "admin",
    action: "employee.update",
    targetType: "employee",
    targetId: "e-0001",
    targetLabel: "王大明",
  },
];

let _logSeq = 0;
export function appendActivityLog(entry) {
  try {
    const log = {
      id: `log-${Date.now()}-${(++_logSeq).toString().padStart(4, "0")}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    activityLogs.unshift(log);
    return log;
  } catch (err) {
    console.warn("[activity-log] append failed", err);
    return null;
  }
}

// 提供 dashboard 用的衍生資料
export function getMonthlyAdded() {
  const months = ["1月", "2月", "3月", "4月", "5月", "6月"];
  return months.map((m, i) => ({
    month: m,
    count: vehicles.filter((v) => Number(v.createdAt.split("-")[1]) === i + 1).length || Math.floor(Math.random() * 3) + 1,
  }));
}

export function getStatusDistribution() {
  return [
    { status: "available", label: "可用", value: vehicles.filter((v) => v.status === "available").length },
    { status: "in_use", label: "使用中", value: vehicles.filter((v) => v.status === "in_use").length },
    { status: "maintenance", label: "維修中", value: vehicles.filter((v) => v.status === "maintenance").length },
  ];
}
