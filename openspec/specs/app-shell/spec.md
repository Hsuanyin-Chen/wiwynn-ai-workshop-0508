## ADDED Requirements

### Requirement: 共用 Layout

系統 SHALL 在登入後所有頁面使用統一 Layout：左側固定側邊導覽 (Sidebar) 顯示應用名稱與導覽連結，主內容區置於右側並支援 padding 與最大寬度限制。

#### Scenario: 登入後看到 Layout
- **WHEN** 使用者完成登入並進入任一受保護頁面
- **THEN** 畫面左側顯示 Sidebar、右上顯示使用者名稱與登出按鈕

#### Scenario: 登入頁無 Layout
- **WHEN** 使用者位於 `/login`
- **THEN** 畫面僅顯示置中的登入表單，不顯示 Sidebar

### Requirement: 路由保護 (ProtectedRoute)

系統 SHALL 提供 `ProtectedRoute` 元件包裝所有需要登入的路由；未登入時 SHALL 導向 `/login` 並保留來源路徑於 `state.from`。

#### Scenario: 未登入訪問 /vehicles
- **WHEN** 未登入使用者直接輸入 `/vehicles`
- **THEN** 系統導向 `/login`，登入成功後返回 `/vehicles`

### Requirement: 角色守門 (RoleGuard)

系統 SHALL 提供 `RoleGuard` 元件，可指定允許的角色清單，當當前使用者角色不符時 SHALL 顯示 403 畫面。`RoleGuard allowedRoles={['admin']}` SHALL 同時用於 `/employees` 與 `/activity-logs`。

#### Scenario: 一般使用者進入 admin-only 路由
- **WHEN** 角色為 `user` 的使用者進入 `/employees` 或 `/activity-logs`
- **THEN** RoleGuard 顯示 403「權限不足」畫面

### Requirement: Toast 與全域錯誤處理

系統 SHALL 提供全域 toast (使用 shadcn `sonner` 或 `toast`) 用於 CRUD 操作成功/失敗訊息；fetch wrapper SHALL 在收到 401 時自動清除 token 並導向 `/login`。

#### Scenario: token 過期自動登出
- **WHEN** 任一 API 呼叫回傳 401
- **THEN** fetch wrapper 清除 localStorage 中的 token 並導向 `/login`，並 toast 顯示「請重新登入」

### Requirement: 活動紀錄路由

系統 SHALL 在 `App.jsx` 新增受保護路由 `/activity-logs`，外層套用 `<ProtectedRoute>` 與 `<RoleGuard allowedRoles={['admin']}>`，內層渲染 `ActivityLogsPage`。

#### Scenario: admin 透過 URL 直接進入
- **WHEN** admin 直接輸入 `/activity-logs`
- **THEN** 系統渲染 `ActivityLogsPage`，包覆於 `AppLayout` 之內

#### Scenario: 未登入訪問
- **WHEN** 未登入使用者直接輸入 `/activity-logs`
- **THEN** ProtectedRoute 導向 `/login`，並保留 `state.from` 為 `/activity-logs`

### Requirement: Sidebar 活動紀錄連結

`AppLayout` Sidebar SHALL 在「員工管理」項目之下新增「使用者紀錄」連結，僅 `isAdmin === true` 時渲染；點擊後導向 `/activity-logs`。

#### Scenario: admin 看到連結
- **WHEN** admin 已登入
- **THEN** Sidebar SHALL 顯示「使用者紀錄」連結，位於「員工管理」之下

#### Scenario: user 看不到連結
- **WHEN** 角色為 `user` 的使用者已登入
- **THEN** Sidebar SHALL NOT 顯示「使用者紀錄」連結
