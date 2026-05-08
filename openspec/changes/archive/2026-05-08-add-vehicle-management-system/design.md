## Context

本專案目前是一個 Node.js (`type: module`) 的 OpenSpec skill 練習儲存庫，僅有 `src/skills/echo.js` 與 Jest 測試，並未有任何前端程式。提案目標為在同一儲存庫導入一個全新的 React 前端 (Vite) 來實作車輛管理系統 MVP，後端以 MSW 模擬。最終預期：開發者只要 `npm install && npm run dev` 即可在瀏覽器看到完整可操作的車輛管理系統雛形，且無須任何外部服務。

利害關係人：
- 內部評估者：希望快速看到 demo 流程 (登入 → 儀表板 → 車輛/員工 CRUD → 角色限制)
- 後續實作者：希望前端架構乾淨，能將 MSW 替換成真實 API

## Goals / Non-Goals

**Goals:**
- 在 1~2 個工作天內可完成的最小可行性方案
- 一份單頁式應用 (SPA)，包含 4 個主要頁面：登入、儀表板、車輛、員工
- 角色驅動的路由保護（admin / user）
- 全部後端互動皆透過 MSW，不需要任何網路連線
- shadcn/ui + Tailwind 的一致視覺風格
- 程式結構模組化，方便未來抽換 MSW 為真實 API（fetch wrapper 集中管理）

**Non-Goals:**
- 真實後端、資料庫、部署 pipeline
- 密碼加密、refresh token、JWT 簽章驗證、SSO
- i18n / a11y 完整審核 / RWD 優化（保持基本能用即可）
- 測試覆蓋率要求（手動驗收即可，可保留範例 unit test）
- 進階圖表互動、檔案匯入匯出、稽核日誌

## Decisions

### D1. 前端建置工具：Vite + React 18
**選擇理由**：Vite 是 shadcn/ui 官方推薦初始化工具之一，啟動快、設定少，符合 MVP 快速 demo 需求。
**替代方案**：Next.js（過於厚重，需要 SSR/路由結構決策；非必要）、CRA（已停止維護）。

### D2. UI 元件庫：shadcn/ui + Tailwind CSS
**選擇理由**：使用者明確指定 Magic UI / shadcn；shadcn 採 copy-into-repo 模式，可控且免授權。圖表使用 `recharts`（shadcn Chart 元件底層即為 recharts）。
**替代方案**：MUI (主題客製化高、但與需求不符)、Ant Design (中後台常用但非指定)。

### D3. 路由：React Router v6
**選擇理由**：成熟穩定，搭配 `<Outlet />` + nested route 易於實作 ProtectedRoute / RoleGuard。
**替代方案**：TanStack Router (型別佳但學習曲線高)、自寫 hash router (MVP 不必要)。

### D4. 狀態管理：React Context (auth) + TanStack Query (server state)
**選擇理由**：MVP 唯一需要全域狀態的就是 auth；其餘 server state 由 TanStack Query 處理快取與重新驗證，避免自行寫 loading/error 樣板。
**替代方案**：Redux Toolkit（過度設計）、Zustand（OK 但 server state 仍要自寫快取）。

### D5. Mock 後端：MSW v2 (Service Worker 模式)
**選擇理由**：MSW v2 對 fetch API 原生支援、handler 寫法清晰；Service Worker 模式可在瀏覽器 DevTools Network 看到請求，利於 demo 與除錯。
**替代方案**：json-server（需另起 process）、Mirage JS（社群活躍度下降）。

### D6. Token 與會話保存：localStorage
**選擇理由**：MVP 等級安全要求；重新整理可保持登入。
**替代方案**：sessionStorage（重整即失效，使用者體驗較差）、cookie + httpOnly（需要真後端支援）。

### D7. 表單與驗證：react-hook-form + zod
**選擇理由**：shadcn `Form` 元件即基於 react-hook-form + zod；型別推導好、驗證錯誤訊息整合簡潔。
**替代方案**：Formik + yup（社群動能較弱）、原生 HTMLFormElement（驗證樣板繁瑣）。

### D8. 既有 `src/skills/` 與新前端的共存方式
**決策**：在 repo 根目錄新增 `index.html`、`vite.config.js`、`src/main.jsx`、`src/App.jsx` 等 React 入口，並將前端原始碼置於 `src/app/`、`src/pages/`、`src/components/`、`src/lib/`、`src/mocks/` 等資料夾。`src/skills/echo.js` 與 Jest 測試維持原樣。Vite 預設只打包 `src/` 中被 import 的檔案，不會誤打包 skills。
**理由**：避免改動既有提交歷史與 skill 結構；僅新增、不破壞。

### D9. 路由結構

```
/                       → redirect to /dashboard or /login
/login                  → LoginPage (no Layout)
                       受保護路由 (ProtectedRoute + AppLayout):
/dashboard              → DashboardPage     (admin & user)
/vehicles               → VehiclesPage      (admin & user)
/employees              → EmployeesPage     (admin only - RoleGuard)
/forbidden              → ForbiddenPage (403)
*                       → NotFoundPage (404)
```

### D10. API 形狀（MSW 端）

```
POST   /api/auth/login              → { token, user: { id, name, role } }
POST   /api/auth/logout             → 204
GET    /api/dashboard/stats         → { totalVehicles, available, inMaintenance, totalEmployees }
GET    /api/dashboard/charts        → { monthlyAdded: [...], statusDistribution: [...] }
GET    /api/vehicles                → Vehicle[]
POST   /api/vehicles                → Vehicle
PUT    /api/vehicles/:id            → Vehicle
DELETE /api/vehicles/:id            → 204
GET    /api/employees               → Employee[]   (admin only → 403)
POST   /api/employees               → Employee
PUT    /api/employees/:id           → Employee
DELETE /api/employees/:id           → 204
```

token 採 `mock-token-<role>-<timestamp>` 字串，MSW 中以 `Authorization: Bearer ...` header 解析角色。

### D11. 資料模型（記憶體）

```ts
type Vehicle = {
  id: string;
  plate: string;            // 車牌
  model: string;            // 型號
  year: number;             // 年份
  status: 'available' | 'in_use' | 'maintenance';
  createdAt: string;
}

type Employee = {
  id: string;
  empNo: string;
  name: string;
  department: string;
  title: string;
  email: string;
}
```

## Risks / Trade-offs

- **[Risk]** localStorage token 易被 XSS 竊取
  → **Mitigation**: MVP 範圍可接受；明示 README 此為 demo，未來導入真後端時改為 httpOnly cookie。
- **[Risk]** MSW Service Worker 在某些 build 模式或瀏覽器設定下無法註冊
  → **Mitigation**: 在 `main.jsx` 中以 `await worker.start({ onUnhandledRequest: 'bypass' })` 阻塞 render，並於失敗時顯示錯誤畫面提示開發者。
- **[Risk]** 既有 Jest 測試與新增的 React 程式可能在 lint 規則上衝突
  → **Mitigation**: 在 `eslint.config.js` 中以 globs 區隔前端與 skills 程式；新增 `eslint-plugin-react-hooks` 限縮在 `src/**/*.{jsx,tsx}` 與 `src/app/**`。
- **[Trade-off]** 採用 JavaScript 而非 TypeScript（package.json 目前無 TS）
  → 為 MVP 速度可接受；但後續若延伸功能建議遷移 TS。可在資料模型處用 JSDoc 補強提示。
- **[Risk]** 重新整理頁面後資料重置可能讓 demo 體驗不佳
  → **Mitigation**: 在 MSW handler 內提供開關，必要時把資料寫入 localStorage（仍屬 MVP 範圍可選）。

## Migration Plan

不涉及線上系統與資料遷移。導入步驟：
1. 在 PR 中新增前端工具鏈與目錄結構
2. 通過 `npm run lint`、`npm test` (既有 echo 測試應持續通過)
3. `npm run dev` 後手動走查所有 spec scenarios
4. 合併到 main 後即可作為 demo

回滾策略：直接 revert 該 PR；新增的檔案皆獨立於既有 skills 程式，不影響現有功能。

## Open Questions

- 是否需要在 README 加入預設帳密與 demo 流程截圖？（建議是，由 tasks 處理）
- KPI 圖表類型是否需要使用者自訂時間範圍？MVP 暫不實作。
- 是否需要 `Remember me` 選項？MVP 暫不實作（預設已寫入 localStorage）。
