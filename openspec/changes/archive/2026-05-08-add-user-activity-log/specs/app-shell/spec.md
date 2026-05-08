## MODIFIED Requirements

### Requirement: 角色守門 (RoleGuard)

系統 SHALL 提供 `RoleGuard` 元件，可指定允許的角色清單，當當前使用者角色不符時 SHALL 顯示 403 畫面。`RoleGuard allowedRoles={['admin']}` SHALL 同時用於 `/employees` 與 `/activity-logs`。

#### Scenario: 一般使用者進入 admin-only 路由
- **WHEN** 角色為 `user` 的使用者進入 `/employees` 或 `/activity-logs`
- **THEN** RoleGuard 顯示 403「權限不足」畫面

## ADDED Requirements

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
