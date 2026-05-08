## MODIFIED Requirements

### Requirement: 新增員工

系統 SHALL 在 admin-only 員工管理頁提供「新增員工」按鈕開啟 Dialog 表單，送出時呼叫 `POST /api/employees`；MSW 端 SHALL 在成功回應前寫入一筆 `action: 'employee.create'` 活動紀錄，`targetId` 為新員工 id、`targetLabel` 為員工姓名。

#### Scenario: 成功新增寫入紀錄
- **WHEN** admin 使用者填妥表單並送出，API 回傳 201
- **THEN** MSW 端 SHALL 寫入一筆 `employee.create` 紀錄，`targetType: 'employee'`、`targetId` 為新建 id、`targetLabel` 為姓名

### Requirement: 編輯員工

系統 SHALL 在每列提供「編輯」按鈕，送出時呼叫 `PUT /api/employees/:id`；MSW 端 SHALL 在成功回應前寫入一筆 `action: 'employee.update'` 活動紀錄。

#### Scenario: 成功編輯寫入紀錄
- **WHEN** admin 使用者修改欄位並送出，API 回傳 200
- **THEN** MSW 端 SHALL 寫入一筆 `employee.update` 紀錄，`targetId` 為員工 id、`targetLabel` 為更新後姓名

### Requirement: 刪除員工

系統 SHALL 在每列提供「刪除」按鈕，點擊後跳出確認 Dialog，確認後呼叫 `DELETE /api/employees/:id`；MSW 端 SHALL 在成功回應前寫入一筆 `action: 'employee.delete'` 活動紀錄。

#### Scenario: 確認刪除寫入紀錄
- **WHEN** admin 使用者於確認 Dialog 點擊「確認」，API 回傳 204
- **THEN** MSW 端 SHALL 寫入一筆 `employee.delete` 紀錄，`targetId` 為被刪除員工 id、`targetLabel` 為被刪除前的姓名

#### Scenario: 非 admin 操作被攔截不寫入
- **WHEN** 角色為 `user` 的請求嘗試呼叫員工 CUD 端點，被 `requireAdmin` 回 403
- **THEN** 系統 SHALL NOT 寫入活動紀錄
