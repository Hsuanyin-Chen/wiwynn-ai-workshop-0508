## Why

VMS 目前無法回溯「誰在何時做了什麼」。當車輛或員工資料出現異常變更時，管理者無從追查；現行流程也缺乏對登入活動的可視性。為了讓管理者能在 demo 與後續真實環境中釐清操作脈絡，需要一個集中查閱的使用者活動紀錄頁。本變更於 MVP 範圍內以前端 + MSW 實作，先驗證資料形狀與互動流程，再交由真實後端落地。

## What Changes

- 新增 `activity-log` capability：定義活動紀錄資料模型 (id / actorId / actorName / actorRole / action / targetType / targetId / timestamp) 與查詢 API
- 新增 admin-only 頁面 `/activity-logs`：表格顯示時間、使用者、動作、目標；提供事件類型 (login/logout/vehicle.*/employee.*) 與使用者下拉篩選；伺服器端分頁
- 修改 `auth` mock handler：`POST /api/auth/login`、`POST /api/auth/logout` 成功時寫入一筆紀錄（登入失敗不記錄）
- 修改 `vehicles` mock handler：POST / PUT / DELETE 成功時寫入紀錄
- 修改 `employees` mock handler：POST / PUT / DELETE 成功時寫入紀錄
- 修改 `mock-api`：`src/mocks/db.js` 新增 `activityLogs` 陣列與 `appendActivityLog()` helper；新增 `GET /api/activity-logs?type=&actorId=&page=&pageSize=` 端點 (admin-only，401/403 沿用 `requireAdmin`)
- 修改 `app-shell`：在 `App.jsx` 加上 `/activity-logs` 受保護路由 (RoleGuard `['admin']`)；Sidebar 在 admin 條件下顯示「使用者紀錄」連結
- Non-goals：不記錄登入失敗、不記錄讀取 (GET) 操作、不顯示欄位 before/after diff、不做 CSV 匯出、不做 localStorage 持久化、不做後端真實寫入

## Capabilities

### New Capabilities
- `activity-log`: 集中記錄與查詢使用者操作（登入登出、vehicles/employees 寫入操作），admin-only

### Modified Capabilities
- `auth`: 登入/登出成功時觸發紀錄寫入
- `vehicles`: 新增 / 修改 / 刪除成功時觸發紀錄寫入
- `employees`: 新增 / 修改 / 刪除成功時觸發紀錄寫入
- `mock-api`: 新增 `activityLogs` 種子與 `appendActivityLog` helper、`GET /api/activity-logs` 端點與 admin 守門
- `app-shell`: 新增 `/activity-logs` 路由（admin-only）與 Sidebar 連結

## Impact

- 新增檔案：`src/pages/ActivityLogsPage.jsx`、`src/mocks/handlers/activity-logs.js`、`src/lib/activity-log.js` (前端 helper，可選)
- 修改檔案：`src/mocks/db.js`、`src/mocks/handlers/{auth,vehicles,employees,index}.js`、`src/App.jsx`、`src/components/AppLayout.jsx`
- 不新增第三方相依套件；資料持久層維持「重整即重置」慣例
- 既有 vehicles / employees handler 邏輯需在「成功 response 之前」插入紀錄寫入點，需同步檢視測試手動驗收清單
- 不影響 `src/skills/echo.js` 與 Jest 測試
