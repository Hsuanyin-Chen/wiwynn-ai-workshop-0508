# activity-log Specification

## Purpose

定義使用者活動紀錄 (Activity Log) 能力：包括資料模型、活動紀錄頁的呈現、篩選與分頁、以及紀錄寫入語義。本能力提供 admin 觀察系統內受監控操作（登入/登出、車輛 CUD、員工 CUD）的稽核軌跡。

## Requirements

### Requirement: 活動紀錄資料模型

系統 SHALL 將每筆活動紀錄表示為下列欄位：`id`、`timestamp` (ISO-8601)、`actorId`、`actorName`、`actorRole` (`admin` | `user`)、`action` (dot-notation 字串)、`targetType` (`auth` | `vehicle` | `employee`)、`targetId` (string | null)、`targetLabel` (string | null)。

#### Scenario: 紀錄包含必要欄位
- **WHEN** 任一受監控操作成功觸發紀錄寫入
- **THEN** 系統建立的 ActivityLog 物件 SHALL 至少填寫 `id`、`timestamp`、`actorId`、`actorName`、`actorRole`、`action`、`targetType`，且 `id` 在所有紀錄中唯一

#### Scenario: 反正規化稱呼
- **WHEN** 紀錄被建立
- **THEN** `actorName` 與 `targetLabel` SHALL 以「該時刻」的字面值寫入；後續使用者改名或目標被刪除時，紀錄內容不變

### Requirement: 活動紀錄頁

系統 SHALL 提供 `/activity-logs` 頁面，僅 `admin` 可進入；以表格顯示「時間、使用者、動作、目標」四欄，依 `timestamp` 由新到舊排列。

#### Scenario: admin 進入頁面
- **WHEN** `admin` 使用者進入 `/activity-logs`
- **THEN** 系統呼叫 `GET /api/activity-logs?page=1&pageSize=20`，並以 shadcn Table 渲染回應的 `items`

#### Scenario: 一般使用者進入頁面
- **WHEN** 角色為 `user` 的使用者直接輸入 `/activity-logs`
- **THEN** RoleGuard 顯示 403「權限不足」畫面，且不發出 `GET /api/activity-logs` 請求

#### Scenario: 紀錄為空
- **WHEN** API 回傳 `items: []` 且 `total: 0`
- **THEN** 表格顯示「目前無活動紀錄」訊息

### Requirement: 篩選與分頁

系統 SHALL 在活動紀錄頁提供「事件類型」與「使用者」兩個下拉篩選，以及分頁控制（每頁 20 筆，可切換頁碼）。篩選與頁碼 SHALL 透過 query params 傳遞至 API：`type`、`actorId`、`page`、`pageSize`。

#### Scenario: 依事件類型篩選
- **WHEN** 使用者於下拉選擇 `vehicle.create`
- **THEN** 系統呼叫 `GET /api/activity-logs?type=vehicle.create&page=1&pageSize=20`，表格僅顯示該類型紀錄，分頁回到第 1 頁

#### Scenario: 依使用者篩選
- **WHEN** 使用者於下拉選擇某 `actorId`
- **THEN** 系統呼叫 `GET /api/activity-logs?actorId=<id>&page=1&pageSize=20`，表格僅顯示該使用者紀錄

#### Scenario: 切換分頁
- **WHEN** 使用者點擊「下一頁」
- **THEN** 系統呼叫 `GET /api/activity-logs?...&page=<n+1>` 並渲染新一頁；篩選條件保留

#### Scenario: 動作顯示在地化
- **WHEN** 表格渲染 `action` 欄位
- **THEN** `auth.login` / `auth.logout` / `vehicle.create` / `vehicle.update` / `vehicle.delete` / `employee.create` / `employee.update` / `employee.delete` SHALL 以對應繁體中文顯示（例：`vehicle.create` → 「新增車輛」）

### Requirement: 紀錄寫入語義

系統 SHALL 僅在受監控操作「成功」（HTTP 2xx 回應之前）寫入活動紀錄；操作失敗或被權限攔截時 SHALL NOT 寫入。紀錄寫入失敗 SHALL NOT 影響主操作的回應結果。

#### Scenario: 主操作失敗時不寫入
- **WHEN** 寫入操作回 4xx/5xx
- **THEN** 系統 SHALL NOT 將該操作寫入活動紀錄

#### Scenario: 紀錄寫入失敗不阻塞
- **WHEN** `appendActivityLog` 內部拋出例外
- **THEN** 系統 SHALL 在 console 警告，但仍回傳主操作的成功 response
