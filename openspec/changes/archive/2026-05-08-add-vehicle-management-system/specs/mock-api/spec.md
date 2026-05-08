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

#### Scenario: 預設帳號可登入
- **WHEN** 使用者以 `admin / admin123` 登入
- **THEN** MSW 回傳 200 與包含 role=admin 的 user 資料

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
