# Build with AI — 課程範例專案

## 專案簡介

本專案是 **Wiwynn「Build with AI」課程**的範例專案，包含兩個並存的目的：

1. **Agent Skills 練習場** — 提供預設的 Agent Skills（提示詞腳本），讓學員體驗如何透過 Claude Code 等 AI 工具，將重複性開發任務（commit 拆分、PR 描述、測試生成、分支命名等）自動化。Skills 同步存在於 `.claude/`、`.agents/`、`.cursor/` 等多個 AI 工具目錄下，可跨 Agent 平台移植。
2. **Vehicle Management System (VMS) MVP** — 一個以 React 18 + Vite 打造的車輛管理系統 SPA，作為練習教材。後端 API 由 [MSW (Mock Service Worker)](https://mswjs.io/) 模擬，無須真實後端即可完整體驗登入、權限保護、CRUD 與儀表板。

> 課程講義：[deanlin.net/course/wiwynn](https://deanlin.net/course/wiwynn)

### 技術棧

| 類別 | 套件 |
|------|------|
| 前端框架 | React 18 + Vite 5 |
| UI / 樣式 | shadcn/ui + Tailwind CSS |
| 路由 / 權限 | React Router v6 |
| Server State | TanStack Query |
| 表單 / 驗證 | react-hook-form + zod |
| 圖表 | recharts |
| Mock API | MSW v2 |
| 測試 | Jest（ESM 模式） |
| Lint / Hook | ESLint 9 + Husky |

---

## 啟動方式

### 環境需求

- **Node.js >= 20**（見 `package.json#engines`）
- npm（或 pnpm / yarn，但本文以 npm 為例）

### 第一次啟動

```bash
# 1. 安裝相依套件
npm install

# 2. 產生 MSW 的 Service Worker（只需執行一次）
npx msw init public/ --save

# 3. 啟動開發伺服器，預設會自動開啟瀏覽器
npm run dev
# → http://localhost:5173
```

### 常用指令

```bash
npm run dev          # 啟動 Vite 開發伺服器
npm run build        # 產生正式環境靜態檔（輸出到 dist/）
npm run preview      # 預覽 build 後的結果
npm run lint         # 執行 ESLint 檢查
npm run lint:fix     # 執行 ESLint 並自動修正
npm test             # 執行 Jest 測試
npm run test:watch   # 以 watch 模式執行測試
```

> **Pre-commit Hook：** Husky 已設定 `pre-commit` 會「並行」跑 `npm run lint` 與 `npm test`，任一失敗即會阻擋 commit。請修正問題而非用 `--no-verify` 繞過。

### 預設帳號（VMS）

| 角色 | 帳號 | 密碼 | 可存取頁面 |
|------|------|------|------------|
| 管理者 (admin) | `admin` | `admin123` | 儀表板、車輛管理、員工管理 |
| 一般使用者 (user) | `user`  | `user123`  | 儀表板、車輛管理 |

> MSW 資料儲存在記憶體中，**重新整理頁面後會還原為初始值**，這是設計使然。

### 主要頁面

- `/login` — 登入頁
- `/dashboard` — 儀表板（KPI 卡片 + 每月新增車輛長條圖、車輛狀態分布圓餅圖）
- `/vehicles` — 車輛 CRUD（所有登入使用者）
- `/employees` — 員工 CRUD（僅 admin；一般使用者進入會看到 403）

---

## Agent Skills

專案內建的 Skills 同時放置於 `.claude/skills/`、`.agents/skills/`、`.agent/skills/` 等多個目錄，方便跨 AI 工具使用。每個 Skill 都是一份提示詞腳本，用來擴充 AI Agent 的特定能力。

### 內建 Skills

| Skill | 說明 |
|-------|------|
| `git-smart-commit`   | 將雜亂的 git 變更依功能邏輯自動拆分成多個有意義的 conventional commit |
| `git-pr-description` | 根據 branch 差異自動產生 Pull Request 的 Title 與 Description |
| `git-branch-name`    | 根據變更內容，設計符合 kebab-case 命名規則的分支名稱 |
| `gen-test-cases`     | 根據選取的程式碼或功能範圍，自動產生測試案例與對應測試程式 |

### 在 Claude Code 使用 Skills

1. 安裝 [Claude Code](https://claude.ai/code)
2. 在專案根目錄啟動 Claude Code
3. 輸入 `/` 即可看到可用的 Skills 清單，選擇後依指引操作

### 自訂或移植 Skills

每個 Skill 的核心是 `SKILL.md`，描述其運作流程與規則。你可以：

- 直接修改現有 Skill 的行為
- 新增屬於自己的 Skill 目錄與 `SKILL.md`
- 將 Skill 邏輯移植到其他 AI Agent 平台（GitHub Copilot、Cursor、Gemini 等）

---

## OpenSpec 工作流程

本專案採用 OpenSpec 的「實驗性工件 (artifact) 工作流程」管理規格與變更：

- 進行中的變更 → `openspec/changes/<slug>/`
- 已封存的變更 → `openspec/changes/archive/YYYY-MM-DD-<slug>/`
- 主規格（archive/sync 後） → `openspec/specs/<capability>/spec.md`

每個流程步驟都有對應的 Skill（`opsx:propose`、`opsx:apply`、`opsx:verify`、`opsx:archive` 等），請透過 Claude Code 觸發，不要手動編輯 OpenSpec 工件。

VMS 完整的需求、設計決策與任務清單見 [openspec/changes/archive/2026-05-08-add-vehicle-management-system/](openspec/changes/archive/2026-05-08-add-vehicle-management-system/)。

---

## 專案結構（重點）

```
.
├── .claude/              # Claude Code 專用 Skills、commands、settings（納入版控）
├── .agents/ .agent/      # 同步給其他 AI 工具的 Skills
├── openspec/             # OpenSpec 規格與變更歷史（納入版控）
├── public/               # 靜態資源；mockServiceWorker.js 由 MSW 自動產生（已被 .gitignore）
├── src/
│   ├── main.jsx          # 入口點：先啟動 MSW，再掛載 React
│   ├── App.jsx           # React Router 路由樹
│   ├── components/       # UI 元件（含 shadcn/ui）
│   ├── contexts/         # AuthContext 等全域狀態
│   ├── lib/              # apiFetch、queryClient、utils
│   ├── mocks/            # MSW handlers + in-memory DB
│   └── skills/           # 課程練習用 JS（echo.js 內含「故意」的 ESLint 違規）
├── eslint.config.js
├── vite.config.js
└── package.json
```
