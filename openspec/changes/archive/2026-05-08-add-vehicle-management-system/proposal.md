## Why

公司需要一個內部車輛管理系統 (Vehicle Management System, VMS) 來集中管理車輛與員工資訊，目前缺乏統一介面，相關資料散落於多份 Excel。本提案以最小可行性方案 (MVP) 建立前端骨架，使用 MSW 模擬 API，先驗證互動流程與權限模型，後續再串接真實後端。

## What Changes

- 新增 React + Vite 前端應用，採用 shadcn/ui 元件庫
- 新增 MSW (Mock Service Worker) 模擬後端 REST API（auth、vehicles、employees、dashboard stats）
- 新增登入頁，支援帳密登入並區分 `admin` 與 `user` 角色（token 寫入 localStorage）
- 新增儀表板頁，上方顯示 KPI 卡片，下方顯示折線/長條圖 (使用 recharts)
- 新增車輛管理頁，所有登入使用者可進行車輛 CRUD 操作
- 新增員工管理頁，僅 `admin` 可存取與進行員工 CRUD 操作
- 新增前端路由保護 (ProtectedRoute / RoleGuard)：未登入導向 `/login`；非 admin 進入員工頁顯示 403
- 不實作真實後端、不實作密碼加密、不實作多語系、不要求測試覆蓋率

## Capabilities

### New Capabilities
- `auth`: 登入登出、會話保存（localStorage token）、角色判斷（admin/user）
- `dashboard`: 取得 KPI 與圖表資料並渲染 (cards + charts)
- `vehicles`: 車輛資料 CRUD，所有已登入使用者可操作
- `employees`: 員工資料 CRUD，僅 admin 可操作
- `mock-api`: 以 MSW 攔截 fetch 請求，提供受保護端點與資料種子 (seed)
- `app-shell`: 提供共用 Layout、側邊導覽、路由保護與角色守門

### Modified Capabilities
<!-- 無，本專案前端目前為空白，全部為新增 -->

## Impact

- 新增前端工具鏈：Vite、React、React Router、shadcn/ui、Tailwind CSS、recharts、MSW、zod、react-hook-form
- 新增 `src/` 下 React 專案結構（與既有 `src/skills/` 並存，不互相影響）
- 新增 `package.json` script：`dev`、`build`、`preview`
- 不影響既有的 OpenSpec skill 練習程式碼 (`src/skills/echo.js`) 與 Jest 測試
