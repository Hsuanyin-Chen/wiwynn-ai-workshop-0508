## ADDED Requirements

### Requirement: 員工管理頁僅 admin 可存取

系統 SHALL 將 `/employees` 路由以 RoleGuard 保護，僅角色為 `admin` 的使用者可進入；其他角色 SHALL 被導向 `/forbidden` 或顯示 403 畫面。

#### Scenario: admin 進入員工頁
- **WHEN** 角色為 `admin` 的使用者導向 `/employees`
- **THEN** 系統正常顯示員工管理頁

#### Scenario: 一般使用者直接輸入員工頁網址
- **WHEN** 角色為 `user` 的使用者於網址列輸入 `/employees`
- **THEN** 系統顯示 403「權限不足」畫面，且不發出員工 API 請求

### Requirement: 員工清單檢視

系統 SHALL 在 `/employees` 顯示員工清單表格，欄位包含 `員工編號`、`姓名`、`部門`、`職稱`、`Email`、`操作`，資料來源為 `GET /api/employees`。

#### Scenario: 載入員工清單
- **WHEN** admin 進入 `/employees`
- **THEN** 系統呼叫 `GET /api/employees` 並以 shadcn Table 顯示資料

### Requirement: 員工 CRUD

系統 SHALL 提供員工的新增、編輯、刪除功能，使用 Dialog 表單與確認 Dialog，分別呼叫 `POST /api/employees`、`PUT /api/employees/:id`、`DELETE /api/employees/:id`。

#### Scenario: 新增員工成功
- **WHEN** admin 填妥員工表單並送出
- **THEN** 系統呼叫 `POST /api/employees`，成功後關閉 Dialog、刷新清單

#### Scenario: 編輯員工成功
- **WHEN** admin 修改欄位並送出
- **THEN** 系統呼叫 `PUT /api/employees/:id`，成功後關閉 Dialog 並刷新清單

#### Scenario: 刪除員工成功
- **WHEN** admin 於確認 Dialog 點擊「確認」
- **THEN** 系統呼叫 `DELETE /api/employees/:id`，成功後刷新清單

### Requirement: 員工 API 後端授權

MSW handler SHALL 檢查請求的 `Authorization` header，token 對應角色非 `admin` 時回傳 HTTP 403。

#### Scenario: 偽造請求被拒絕
- **WHEN** 非 admin token 直接呼叫 `GET /api/employees`
- **THEN** MSW 回傳 HTTP 403 與 `{ "message": "Forbidden" }`
