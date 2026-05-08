## Context

VMS MVP 已具備 auth、vehicles、employees、dashboard 等 capability，使用 MSW 模擬後端、資料保存於 `src/mocks/db.js` 的記憶體陣列。本變更要在不破壞既有「重整即重置」慣例的前提下，新增使用者操作紀錄頁。所有寫入點都已集中在 mock handlers 中，這讓「紀錄寫入」可以收斂到後端 (MSW) 而不是散落在前端各個 mutation 成功回呼，避免重複實作與遺漏。

利害關係人：
- 管理者：希望集中查看「誰在何時做了什麼」並能依事件類型 / 使用者快速過濾
- 後續實作者：希望紀錄寫入點清楚、容易抽換為真實後端 (audit log service)

## Goals / Non-Goals

**Goals:**
- 在現有 MSW 架構下以最少新增檔案達成紀錄查詢功能
- 紀錄資料形狀貼近真實 audit log，未來可直接對應後端 schema
- 寫入點集中於 handler，不污染 React 元件
- admin-only 端點與頁面，沿用既有 `requireAdmin` 與 `RoleGuard` 慣例

**Non-Goals:**
- 不記錄登入失敗 (避免 noise；後續資安需求再加)
- 不記錄 GET / 讀取操作
- 不顯示欄位 before/after diff
- 不做 CSV / Excel 匯出
- 不做 localStorage 持久化（沿用 MVP 慣例）
- 不做即時推送 (WebSocket / SSE)

## Decisions

### D1. 紀錄寫入點：mock handler 內聯，透過 `appendActivityLog()` helper

**選擇理由**：寫入點在 handler 內最後成功回應之前，可確保「mutation 成功才寫紀錄」，且未來 handler 換成真實 API 時，後端通常也會在 service 層自行 audit，前端不需要再多一層；helper 讓欄位填寫不易出錯。

**替代方案**：
- 在前端 mutation `onSuccess` 中呼叫 `POST /api/activity-logs`：產生額外往返、需處理失敗一致性，且元件需感知 audit 細節
- 用 fetch wrapper 攔截寫入：難以取得業務語義（哪個欄位才是 targetId、user-friendly action 名稱）

### D2. 紀錄資料形狀：`action` 為 dot-notation 字串，targetType / targetId 獨立欄位

```ts
type ActivityLog = {
  id: string;                // uuid
  timestamp: string;         // ISO-8601
  actorId: string;           // user.id (login/logout 也記錄)
  actorName: string;         // 反正規化，避免 join，同時保留 admin 改名歷史
  actorRole: 'admin' | 'user';
  action: 'auth.login' | 'auth.logout'
        | 'vehicle.create' | 'vehicle.update' | 'vehicle.delete'
        | 'employee.create' | 'employee.update' | 'employee.delete';
  targetType: 'auth' | 'vehicle' | 'employee';
  targetId: string | null;   // login/logout 為 null
  targetLabel: string | null;// e.g. 車牌或員工姓名，方便 UI 顯示
}
```

**選擇理由**：dot-notation `vehicle.create` 同時是顯示 key 與篩選 key，UI 直接以對照表轉中文；`targetType` 拆出來方便日後做 `WHERE targetType = ?` 類型篩選；反正規化 `actorName` / `targetLabel` 可避免 UI 額外查表。

**替代方案**：
- 單一 `description: string`：易寫、難篩選與翻譯
- 完全正規化（只記 id）：UI 需要 join 多筆 query，且使用者改名後歷史會被覆寫

### D3. 分頁：MSW handler 端 server-side 分頁 (`?page=&pageSize=`)，預設 `pageSize=20`

**選擇理由**：與真實後端 API 行為一致；前端不會把整個 log 陣列載到記憶體；資料增長到數百筆時也不影響表格效能。回應形狀：`{ items: ActivityLog[], total: number, page: number, pageSize: number }`。

**替代方案**：
- Client-side slice：MVP 量小可行，但無法練習 server pagination 慣例，未來換真實後端會再改一次
- Cursor-based：對 MVP 過度設計

### D4. 篩選：query params (`type`, `actorId`)，server 端過濾

**選擇理由**：與 D3 對齊（分頁前先過濾才正確）；前端僅維護 filter state 與呼叫 query，TanStack Query 以 `[type, actorId, page]` 作為 query key 自動快取。

**替代方案**：
- 前端載全部後 filter：與 D3 衝突
- POST + body：非語意化，不利除錯

### D5. Sidebar 入口位置：「員工管理」之下、admin 才顯示

**選擇理由**：使用者紀錄屬管理性質，與員工管理同性質區塊；admin 才有路由權限，連結也應只在 admin 顯示，避免 user 看到死連結。

**替代方案**：
- 放在最下方獨立「系統」分組：MVP 只有一個系統項目，分組過早

### D6. 紀錄寫入失敗策略：silent (try/catch swallow)

**選擇理由**：audit 寫入失敗不應該擋住主操作（例如車輛新增成功但紀錄失敗，不該回 500）；in-memory push 幾乎不會失敗，但仍以 try/catch 包覆以便未來抽換真實 API 時保留此語義。失敗只在 console.warn。

**替代方案**：寫入失敗回 500 → 影響主操作體驗，且 audit 不應是阻塞性需求。

## Risks / Trade-offs

- **[Risk]** 紀錄寫入散在多個 handler，欄位填寫易不一致
  → **Mitigation**: `appendActivityLog()` helper 強制必填參數；handler 透過解構 user 物件傳入。
- **[Risk]** 紀錄無上限，單一 session 大量操作可能造成記憶體膨脹
  → **Mitigation**: MVP 接受；如成為問題，未來在 helper 中加入 FIFO 截斷（保留最後 N 筆）。
- **[Trade-off]** 反正規化 `actorName` / `targetLabel` 會與來源資料不同步
  → 此為 audit log 慣例（保留歷史時點的稱呼），不視為 bug。

## Open Questions

- 是否要在「目標」欄位提供連結跳轉到該車輛 / 員工的編輯 dialog？MVP 暫不實作，留待後續。
- 是否需要顯示來源 IP？MSW 無法取得真實 IP，且 MVP 範圍不需要。
