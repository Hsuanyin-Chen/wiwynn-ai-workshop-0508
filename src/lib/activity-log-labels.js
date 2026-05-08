export const ACTION_LABELS = {
  "auth.login": "登入",
  "auth.logout": "登出",
  "vehicle.create": "新增車輛",
  "vehicle.update": "更新車輛",
  "vehicle.delete": "刪除車輛",
  "employee.create": "新增員工",
  "employee.update": "更新員工",
  "employee.delete": "刪除員工",
};

export const ACTION_OPTIONS = Object.entries(ACTION_LABELS).map(
  ([value, label]) => ({ value, label }),
);
