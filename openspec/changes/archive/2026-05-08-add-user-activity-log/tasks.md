## 1. Mock 後端：資料層與 helper

- [x] 1.1 在 `src/mocks/db.js` 新增 `activityLogs: []` 陣列與 ≥3 筆種子紀錄（涵蓋至少兩種 `action`，例如一筆 `auth.login`、一筆 `vehicle.create`、一筆 `employee.update`），timestamp 使用相對於啟動時間的固定偏移避免 demo 時看起來都是「剛剛」
- [x] 1.2 在 `src/mocks/db.js` 新增並 export `appendActivityLog(entry)` helper：自動補 `id` (使用 `crypto.randomUUID()`) 與 `timestamp` (`new Date().toISOString()`)，以 `unshift` 推入陣列開頭；以 `try/catch` 包覆並在失敗時 `console.warn`
- [x] 1.3 在 `src/mocks/auth-middleware.js` 確認 `requireAdmin` 已可被新 handler 重用；若無則補上（回 403 `{ message: 'Forbidden' }`）；同檔案另外輸出 `getActorFromRequest(request)`，從 `Authorization` header 解析出 `{ actorId, actorName, actorRole }` 供 handler 寫紀錄使用

## 2. Mock 後端：activity-logs handler

- [x] 2.1 新增 `src/mocks/handlers/activity-logs.js`：實作 `GET /api/activity-logs`，先 `requireAuth` 再 `requireAdmin`；解析 `type`、`actorId`、`page` (預設 1)、`pageSize` (預設 20) query params；過濾 → 依 `timestamp` desc 排序 → 切片；回傳 `{ items, total, page, pageSize }`
- [x] 2.2 在 `src/mocks/handlers/index.js` 將 `activityLogsHandlers` 加入 export 與聚合陣列

## 3. 既有 handler 加入紀錄寫入點

- [x] 3.1 修改 `src/mocks/handlers/auth.js`：`POST /api/auth/login` 帳密正確後、回傳 200 之前呼叫 `appendActivityLog({ actorId: user.id, actorName: user.name, actorRole: user.role, action: 'auth.login', targetType: 'auth', targetId: null, targetLabel: null })`；登入失敗（401）路徑不寫
- [x] 3.2 修改 `src/mocks/handlers/auth.js`：`POST /api/auth/logout` 寫入 `auth.logout` 紀錄（actor 取自 `getActorFromRequest`）
- [x] 3.3 修改 `src/mocks/handlers/vehicles.js`：POST 成功後寫 `vehicle.create`，`targetId` 為新 id、`targetLabel` 為車牌
- [x] 3.4 修改 `src/mocks/handlers/vehicles.js`：PUT 成功後寫 `vehicle.update`，`targetLabel` 為更新後車牌
- [x] 3.5 修改 `src/mocks/handlers/vehicles.js`：DELETE 成功後寫 `vehicle.delete`，`targetLabel` 為刪除前的車牌（需先取再刪）
- [x] 3.6 修改 `src/mocks/handlers/employees.js`：POST/PUT/DELETE 成功後寫對應 `employee.*` 紀錄；非 admin 被 `requireAdmin` 攔截的路徑不寫

## 4. 前端：頁面與路由

- [x] 4.1 新增 `src/pages/ActivityLogsPage.jsx`：以 `useQuery(['activity-logs', { type, actorId, page }], ...)` 透過 `apiFetch` 呼叫 `GET /api/activity-logs`；表格欄位：時間（格式化為 `YYYY-MM-DD HH:mm:ss`）、使用者（`actorName` + role badge）、動作（中文化字典查表）、目標（`targetLabel ?? '—'`）；空狀態顯示「目前無活動紀錄」
- [x] 4.2 在 `ActivityLogsPage.jsx` 加入兩個 shadcn `Select` 篩選：事件類型（含「全部」+ 8 種 action）、使用者（從 `db` users 衍生選項，前端可暫時 hardcode 或新增 `GET /api/users` mini endpoint；MVP 直接 hardcode admin/user 兩位即可）
- [x] 4.3 在 `ActivityLogsPage.jsx` 加入分頁控制：上一頁 / 下一頁按鈕 + 「第 X 頁 / 共 Y 頁」文字，依 `total / pageSize` 計算總頁數；切換頁碼時 `useQuery` 自動重抓
- [x] 4.4 新增 `src/lib/activity-log-labels.js`：輸出 `ACTION_LABELS` 字典（`auth.login` → 「登入」、`vehicle.create` → 「新增車輛」等 8 條對照）；給 page 與未來其他元件共用
- [x] 4.5 修改 `src/App.jsx`：在 `/employees` 後面新增 `/activity-logs` 路由，外層 `<ProtectedRoute>` + `<RoleGuard allowedRoles={['admin']}>` + `<AppLayout>`
- [x] 4.6 修改 `src/components/AppLayout.jsx`：Sidebar 在「員工管理」之下新增「使用者紀錄」連結（icon 用 `lucide-react` 的 `History` 或 `ScrollText`），條件 `isAdmin && ...`

## 5. 手動驗收

- [ ] 5.1 `npm run dev` 啟動成功，瀏覽器 console 顯示 `[MSW] Mocking enabled`，無未處理請求警告
- [ ] 5.2 admin 登入後 Sidebar 顯示「使用者紀錄」項目；user 登入後不顯示
- [ ] 5.3 admin 進入 `/activity-logs`：表格顯示 ≥ 3 筆種子紀錄、時間由新到舊、欄位皆有值或顯示 `—`
- [ ] 5.4 user 直接輸入 `/activity-logs`：顯示 403「權限不足」，Network 無 `GET /api/activity-logs` 請求
- [ ] 5.5 admin 走查 vehicles 完整 CRUD，每次操作完回到 `/activity-logs` 應看到對應 `vehicle.create/update/delete` 紀錄出現在最上方
- [ ] 5.6 admin 走查 employees 完整 CRUD，紀錄寫入正確；user 嘗試呼叫 employees PUT/DELETE 被 403 → 紀錄頁無新增項
- [ ] 5.7 篩選驗收：選「新增車輛」→ 表格只剩 `vehicle.create`；選某 actor → 只剩該人；切換頁碼後篩選保留
- [ ] 5.8 登出再登入：紀錄頁應出現一筆 `auth.logout` 與一筆 `auth.login`；輸入錯誤密碼 → 紀錄頁不出現失敗紀錄
- [ ] 5.9 重新整理頁面：紀錄回到種子狀態（驗證符合 MVP「重整即重置」慣例）
- [ ] 5.10 `npm run lint` 通過（新增程式碼 0 errors / 0 warnings；既有 `src/skills/echo.js` 違規不在範圍）；`vite build` 成功
