## ADDED Requirements

### Requirement: MSW 攔截 API 請求

系統 SHALL 在開發環境啟動時透過 MSW Service Worker 攔截 `/api/**` 請求，並提供本地模擬回應；正式 build 模式下亦可啟用 MSW 以便展示 demo。

#### Scenario: 開發環境啟動 MSW
- **WHEN** 專案以 `npm run dev` 啟動
- **THEN** main entry 在 React render 之前完成 MSW worker 註冊與 `start()`，console 顯示 `[MSW] Mocking enabled`

### Requirement: 種子資料

MSW SHALL 在初始化時提供以下種子資料：
- 兩位使用者：`admin / admin123` (role=admin)、`user / user123` (role=user)
- 至少 5 筆車輛資料 (含不同狀態)
- 至少 5 筆員工資料
- 至少 3 筆預先存在的 `activityLogs`，涵蓋至少兩種 `action` 類型，方便首次進入頁面即有資料可看

#### Scenario: 預設帳號可登入
- **WHEN** 使用者以 `admin / admin123` 登入
- **THEN** MSW 回傳 200 與包含 role=admin 的 user 資料

#### Scenario: 首次進入頁面有種子資料
- **WHEN** admin 在剛載入頁面後進入 `/activity-logs`
- **THEN** 表格 SHALL 顯示 ≥ 3 筆種子紀錄

### Requirement: 受保護端點驗證 token

除 `POST /api/auth/login` 外，所有 `/api/**` 端點 SHALL 檢查 `Authorization: Bearer <token>` header，token 無效或缺漏時回傳 HTTP 401。

#### Scenario: 無 token 取得車輛清單
- **WHEN** 客戶端未帶 Authorization header 呼叫 `GET /api/vehicles`
- **THEN** MSW 回傳 HTTP 401 與 `{ "message": "Unauthorized" }`

### Requirement: 資料持久層

MSW handler SHALL 將資料保存於記憶體變數，CRUD 操作即時反映；頁面重新整理時資料 MAY 重置回種子資料 (MVP 不要求 localStorage 持久化)。

#### Scenario: 同一頁面 session 內 CRUD 一致
- **WHEN** 使用者新增一筆車輛後重新查詢
- **THEN** 清單包含新增的車輛

### Requirement: 活動紀錄端點

MSW SHALL 提供 `GET /api/activity-logs` 端點，僅 `admin` 可呼叫；支援 query params `type`、`actorId`、`page`、`pageSize`；回應形狀為 `{ items: ActivityLog[], total: number, page: number, pageSize: number }`，`items` 依 `timestamp` 由新到舊排列。

#### Scenario: admin 取得分頁紀錄
- **WHEN** admin 呼叫 `GET /api/activity-logs?page=1&pageSize=20`
- **THEN** MSW 回傳 200 與 `{ items, total, page: 1, pageSize: 20 }`，`items.length <= 20`，且依 `timestamp` desc

#### Scenario: 非 admin 被攔截
- **WHEN** 角色為 `user` 的請求呼叫 `GET /api/activity-logs`
- **THEN** MSW 透過 `requireAdmin` 回 403 `{ "message": "Forbidden" }`

#### Scenario: 未帶 token
- **WHEN** 客戶端未帶 Authorization header
- **THEN** MSW 透過 `requireAuth` 回 401 `{ "message": "Unauthorized" }`

#### Scenario: 依事件類型過濾
- **WHEN** 呼叫 `GET /api/activity-logs?type=vehicle.create`
- **THEN** 回應 `items` 僅包含 `action === 'vehicle.create'` 的紀錄；`total` 為過濾後總數

#### Scenario: 依使用者過濾
- **WHEN** 呼叫 `GET /api/activity-logs?actorId=<id>`
- **THEN** 回應 `items` 僅包含 `actorId` 相符的紀錄

#### Scenario: 同時過濾 + 分頁
- **WHEN** 呼叫 `GET /api/activity-logs?type=vehicle.update&page=2&pageSize=10`
- **THEN** MSW 先過濾後再分頁，回傳第 11~20 筆 `vehicle.update` 紀錄

### Requirement: 活動紀錄資料層與 helper

`src/mocks/db.js` SHALL 新增 `activityLogs: ActivityLog[]` 陣列，並輸出 `appendActivityLog(entry)` helper：填入 `id` (uuid)、`timestamp` (`new Date().toISOString()`)，將 entry push 至陣列前端。helper SHALL 以 try/catch 保護，內部例外 SHALL 僅 `console.warn`，不向上拋。

#### Scenario: helper 自動補欄位
- **WHEN** handler 呼叫 `appendActivityLog({ actorId, actorName, actorRole, action, targetType, targetId, targetLabel })`
- **THEN** `activityLogs` 新增的物件 SHALL 自動含有唯一 `id` 與 ISO-8601 `timestamp`

#### Scenario: helper 內部失敗不阻塞
- **WHEN** `appendActivityLog` 內部拋出例外
- **THEN** helper SHALL 不再向上拋出，呼叫端 handler 仍可繼續回傳成功 response
