## ADDED Requirements

### Requirement: 儀表板 KPI 卡片

系統 SHALL 在 `/dashboard` 上方顯示至少 4 張 KPI 卡片：總車輛數、可用車輛數、維修中車輛數、總員工數，資料來源為 `GET /api/dashboard/stats`。

#### Scenario: KPI 資料載入成功
- **WHEN** 已登入使用者進入 `/dashboard`
- **THEN** 系統呼叫 `GET /api/dashboard/stats` 並在卡片中顯示對應數值

#### Scenario: KPI 載入中顯示骨架
- **WHEN** API 尚未回應
- **THEN** 卡片顯示 shadcn/ui Skeleton 占位

### Requirement: 儀表板資料圖表

系統 SHALL 在 KPI 卡片下方顯示至少一張資料圖表（例如：每月新增車輛長條圖、車輛狀態分布圓餅圖），資料來源為 `GET /api/dashboard/charts`。

#### Scenario: 圖表資料渲染
- **WHEN** `GET /api/dashboard/charts` 成功回應
- **THEN** 系統使用 recharts 渲染對應圖表並標示軸線、圖例

#### Scenario: 圖表 API 失敗
- **WHEN** `GET /api/dashboard/charts` 回應失敗
- **THEN** 圖表區塊顯示「載入失敗」訊息與重試按鈕
