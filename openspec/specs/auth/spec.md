## ADDED Requirements

### Requirement: 使用者帳密登入

系統 SHALL 提供登入頁，使用者輸入帳號與密碼後呼叫 `POST /api/auth/login`，成功時回傳 token 與使用者資訊（含 `role` 欄位，值為 `admin` 或 `user`），並在回應前 SHALL 寫入一筆 `action: 'auth.login'` 的活動紀錄；登入失敗（401）SHALL NOT 寫入紀錄。

#### Scenario: 帳密正確登入成功
- **WHEN** 使用者輸入有效帳密並送出表單
- **THEN** 系統呼叫 `POST /api/auth/login`，將回傳的 token 與使用者資訊存入 localStorage、導向 `/dashboard`，並在 MSW 端寫入一筆 `auth.login` 活動紀錄（actor 為登入者本人，`targetType: 'auth'`、`targetId: null`）

#### Scenario: 帳密錯誤
- **WHEN** 使用者輸入無效帳密並送出表單
- **THEN** 系統顯示「帳號或密碼錯誤」錯誤訊息，不更動 localStorage，亦 SHALL NOT 寫入活動紀錄

#### Scenario: 表單欄位空白
- **WHEN** 使用者未填寫帳號或密碼即送出
- **THEN** 系統以 client-side 驗證阻擋送出並提示必填

### Requirement: 會話保存與登出

系統 SHALL 將登入 token 與使用者資訊保存於 localStorage，使用者重新整理頁面時仍可保持登入狀態；登出時 SHALL 清除 localStorage 並導向 `/login`，並在呼叫 `POST /api/auth/logout` 時於 MSW 端寫入一筆 `action: 'auth.logout'` 活動紀錄。

#### Scenario: 重新整理仍保持登入
- **WHEN** 已登入使用者重新整理頁面
- **THEN** 系統由 localStorage 還原認證狀態，繼續顯示原本頁面

#### Scenario: 點擊登出
- **WHEN** 使用者點擊側邊欄的登出按鈕
- **THEN** 系統呼叫 `POST /api/auth/logout`、清除 localStorage 中的 token 與使用者資訊、導向 `/login`，且 MSW 端 SHALL 寫入一筆 `auth.logout` 活動紀錄

### Requirement: 角色判斷

系統 SHALL 在認證 context 中暴露 `user.role`，供路由與 UI 元件用於授權判斷。

#### Scenario: admin 可看到員工管理連結
- **WHEN** 角色為 `admin` 的使用者瀏覽應用
- **THEN** 側邊欄顯示「員工管理」項目

#### Scenario: 一般使用者看不到員工管理連結
- **WHEN** 角色為 `user` 的使用者瀏覽應用
- **THEN** 側邊欄不顯示「員工管理」項目
