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

### Requirement: 新增員工

系統 SHALL 在 admin-only 員工管理頁提供「新增員工」按鈕開啟 Dialog 表單，送出時呼叫 `POST /api/employees`；MSW 端 SHALL 在成功回應前寫入一筆 `action: 'employee.create'` 活動紀錄，`targetId` 為新員工 id、`targetLabel` 為員工姓名。

#### Scenario: 成功新增寫入紀錄
- **WHEN** admin 使用者填妥表單並送出，API 回傳 201
- **THEN** MSW 端 SHALL 寫入一筆 `employee.create` 紀錄，`targetType: 'employee'`、`targetId` 為新建 id、`targetLabel` 為姓名

### Requirement: 編輯員工

系統 SHALL 在每列提供「編輯」按鈕，送出時呼叫 `PUT /api/employees/:id`；MSW 端 SHALL 在成功回應前寫入一筆 `action: 'employee.update'` 活動紀錄。

#### Scenario: 成功編輯寫入紀錄
- **WHEN** admin 使用者修改欄位並送出，API 回傳 200
- **THEN** MSW 端 SHALL 寫入一筆 `employee.update` 紀錄，`targetId` 為員工 id、`targetLabel` 為更新後姓名

### Requirement: 刪除員工

系統 SHALL 在每列提供「刪除」按鈕，點擊後跳出確認 Dialog，確認後呼叫 `DELETE /api/employees/:id`；MSW 端 SHALL 在成功回應前寫入一筆 `action: 'employee.delete'` 活動紀錄。

#### Scenario: 確認刪除寫入紀錄
- **WHEN** admin 使用者於確認 Dialog 點擊「確認」，API 回傳 204
- **THEN** MSW 端 SHALL 寫入一筆 `employee.delete` 紀錄，`targetId` 為被刪除員工 id、`targetLabel` 為被刪除前的姓名

#### Scenario: 非 admin 操作被攔截不寫入
- **WHEN** 角色為 `user` 的請求嘗試呼叫員工 CUD 端點，被 `requireAdmin` 回 403
- **THEN** 系統 SHALL NOT 寫入活動紀錄

### Requirement: 員工 API 後端授權

MSW handler SHALL 檢查請求的 `Authorization` header，token 對應角色非 `admin` 時回傳 HTTP 403。

#### Scenario: 偽造請求被拒絕
- **WHEN** 非 admin token 直接呼叫 `GET /api/employees`
- **THEN** MSW 回傳 HTTP 403 與 `{ "message": "Forbidden" }`
