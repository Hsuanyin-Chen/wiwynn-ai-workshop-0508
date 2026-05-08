## 1. 工具鏈與專案骨架

- [x] 1.1 在 `package.json` 新增 dependencies：`react`、`react-dom`、`react-router-dom`、`@tanstack/react-query`、`react-hook-form`、`zod`、`@hookform/resolvers`、`recharts`、`lucide-react`、`class-variance-authority`、`clsx`、`tailwind-merge`、`sonner`
- [x] 1.2 新增 devDependencies：`vite`、`@vitejs/plugin-react`、`tailwindcss`、`postcss`、`autoprefixer`、`msw`、`eslint-plugin-react`、`eslint-plugin-react-hooks`、`eslint-plugin-jsx-a11y`
- [x] 1.3 新增 npm scripts：`dev`、`build`、`preview`，保留既有 `lint`、`test`
- [x] 1.4 新增 `vite.config.js`（含 `@vitejs/plugin-react`、`alias '@' → src`）
- [x] 1.5 新增 `index.html` 於專案根目錄，掛載 `<div id="root">` 與 `src/main.jsx`
- [x] 1.6 新增 Tailwind 設定 `tailwind.config.js`、`postcss.config.js`、`src/styles/index.css`（含 `@tailwind base/components/utilities`）
- [x] 1.7 初始化 shadcn/ui (`components.json`)，匯入 button、input、label、card、dialog、form、table、dropdown-menu、avatar、skeleton、sonner、tabs、badge 等基礎元件至 `src/components/ui/`
- [x] 1.8 更新 `eslint.config.js`：對 `src/**/*.{js,jsx}` 啟用 React 與 React Hooks 規則，但排除 `src/skills/**`
- [x] 1.9 在 `README.md` 新增「VMS 前端」段落，列出預設帳密與啟動指令

## 2. MSW Mock 後端

- [x] 2.1 執行 `npx msw init public/ --save` 產生 `mockServiceWorker.js`
- [x] 2.2 新增 `src/mocks/db.js`：種子資料（5 筆車輛、5 筆員工、admin/user 兩個帳號）
- [x] 2.3 新增 `src/mocks/handlers/auth.js`：`POST /api/auth/login`、`POST /api/auth/logout`
- [x] 2.4 新增 `src/mocks/handlers/dashboard.js`：`GET /api/dashboard/stats`、`GET /api/dashboard/charts`
- [x] 2.5 新增 `src/mocks/handlers/vehicles.js`：vehicles CRUD handlers
- [x] 2.6 新增 `src/mocks/handlers/employees.js`：employees CRUD handlers，並檢查 token 角色，非 admin 回 403
- [x] 2.7 新增 `src/mocks/auth-middleware.js`：共用 token 驗證 helper（解析 `Authorization: Bearer mock-token-<role>-<ts>`），未授權回 401
- [x] 2.8 新增 `src/mocks/browser.js`：`setupWorker(...handlers)` 並匯出 `worker`
- [x] 2.9 在 `src/main.jsx` 啟動前 `await worker.start({ onUnhandledRequest: 'bypass' })`

## 3. 共用基礎設施

- [x] 3.1 新增 `src/lib/api.js`：`apiFetch(path, options)` wrapper，自動帶 Authorization header；遇 401 自動清除 localStorage 並導向 `/login`
- [x] 3.2 新增 `src/lib/queryClient.js`：建立 TanStack Query client，並於 `App.jsx` 以 `QueryClientProvider` 包裹
- [x] 3.3 新增 `src/lib/auth-storage.js`：封裝 localStorage 存取（`getToken/setToken/clearAuth/getUser`）
- [x] 3.4 新增 `src/contexts/AuthContext.jsx`：提供 `useAuth()`，含 `user`、`login()`、`logout()`、`isAuthenticated`、`isAdmin`
- [x] 3.5 新增 `src/components/ProtectedRoute.jsx`：未登入導向 `/login` 並保留 `state.from`
- [x] 3.6 新增 `src/components/RoleGuard.jsx`：支援 `allowedRoles` prop，不符時 render `ForbiddenPage`
- [x] 3.7 新增 `src/components/AppLayout.jsx`：左側 Sidebar (Dashboard、車輛管理、admin 才顯示員工管理) + 右上使用者下拉 (登出)
- [x] 3.8 新增 `<Toaster />` (sonner) 至 `App.jsx` 根節點

## 4. 頁面：登入

- [x] 4.1 新增 `src/pages/LoginPage.jsx`：使用 shadcn `Card` + `Form` + zod schema (帳號/密碼必填)
- [x] 4.2 串接 `useAuth().login`，成功後 `navigate(from || '/dashboard', { replace: true })`
- [x] 4.3 失敗時以 sonner toast 顯示錯誤訊息

## 5. 頁面：儀表板

- [x] 5.1 新增 `src/pages/DashboardPage.jsx`
- [x] 5.2 上方以 4 張 shadcn `Card` 顯示 KPI（總車輛、可用、維修中、員工數），載入中顯示 `Skeleton`
- [x] 5.3 下方以 recharts BarChart 顯示「每月新增車輛」、PieChart 顯示「車輛狀態分布」
- [x] 5.4 使用 `useQuery` 呼叫 `/api/dashboard/stats` 與 `/api/dashboard/charts`，錯誤時顯示重試按鈕

## 6. 頁面：車輛管理

- [x] 6.1 新增 `src/pages/VehiclesPage.jsx`：使用 shadcn `Table` 列出車輛
- [x] 6.2 新增 `src/components/vehicles/VehicleFormDialog.jsx`（同表單支援新增 / 編輯，由 `mode` prop 決定）
- [x] 6.3 新增 `src/components/vehicles/DeleteConfirmDialog.jsx`（可重用於員工頁；實際存放於 `src/components/DeleteConfirmDialog.jsx` 以利共用）
- [x] 6.4 串接 `useQuery('/api/vehicles')` 與 mutation hooks，成功後 invalidate query 並 toast 提示
- [x] 6.5 表格空狀態顯示「目前無車輛資料」訊息

## 7. 頁面：員工管理 (admin only)

- [x] 7.1 新增 `src/pages/EmployeesPage.jsx`，外層以 `RoleGuard allowedRoles={['admin']}` 包裹
- [x] 7.2 新增 `src/components/employees/EmployeeFormDialog.jsx`
- [x] 7.3 串接 employees `useQuery` 與 mutation hooks
- [x] 7.4 新增 `src/pages/ForbiddenPage.jsx` 與 `src/pages/NotFoundPage.jsx`

## 8. 路由與入口整合

- [x] 8.1 新增 `src/main.jsx`：啟動 MSW → render `<BrowserRouter><App /></BrowserRouter>`
- [x] 8.2 新增 `src/App.jsx`：定義 `<Routes>`，包含 `/login`、受保護的 `/dashboard`、`/vehicles`、`/employees`，以及 `/forbidden`、`*`（NotFound）
- [x] 8.3 在 Sidebar 中根據 `isAdmin` 條件渲染「員工管理」連結

## 9. 手動驗收

- [x] 9.1 `npm run dev` 啟動成功，Vite 5.4 已監聽 5173；`mockServiceWorker.js` 可正常服務 (HTTP 200)；`[MSW] Mocking enabled` 需在瀏覽器 console 觀察。
- [x] 9.2 走查 spec scenarios：登入成功/失敗、重整保持登入、登出、admin 看到員工連結、user 看不到、user 直接輸入 `/employees` 顯示 403 — 使用者於瀏覽器確認功能符合預期
- [x] 9.3 走查 KPI 載入中骨架、圖表載入失敗重試 — 使用者於瀏覽器確認功能符合預期
- [x] 9.4 走查 vehicles 與 employees 完整 CRUD（含必填驗證、刪除確認）— 使用者於瀏覽器確認功能符合預期
- [x] 9.5 `npm run lint` 通過（自動產生的所有新前端程式碼 0 errors / 0 warnings；既有 `src/skills/echo.js` 的 ESLint 違規為課程練習保留，不在本變更範圍）；`vite build` 成功（2801 modules）；`npm test` 在執行前即已存在 Windows 路徑問題與 echo.js 練習檔尚未實作，與本變更無關。
- [ ] 9.6 在 README 補上 demo 截圖或操作 GIF（可選；保留待使用者自行截圖）
