## MODIFIED Requirements

### Requirement: 新增車輛

系統 SHALL 提供「新增車輛」按鈕開啟 Dialog 表單，欄位包含車牌號碼、型號、年份、狀態，送出時呼叫 `POST /api/vehicles`，成功後關閉 Dialog 並重新整理清單；MSW 端 SHALL 在成功回應前寫入一筆 `action: 'vehicle.create'` 活動紀錄，`targetId` 為新車輛 id、`targetLabel` 為車牌。

#### Scenario: 成功新增寫入紀錄
- **WHEN** 使用者填妥表單並送出，API 回傳 201
- **THEN** MSW 端 SHALL 寫入一筆 `vehicle.create` 紀錄，`actor*` 取自當前 token 對應使用者、`targetType: 'vehicle'`、`targetId` 為新建 id、`targetLabel` 為車牌

### Requirement: 編輯車輛

系統 SHALL 在每列提供「編輯」按鈕，開啟預先填入既有資料的 Dialog 表單，送出時呼叫 `PUT /api/vehicles/:id`；MSW 端 SHALL 在成功回應前寫入一筆 `action: 'vehicle.update'` 活動紀錄。

#### Scenario: 成功編輯寫入紀錄
- **WHEN** 使用者修改欄位並送出，API 回傳 200
- **THEN** MSW 端 SHALL 寫入一筆 `vehicle.update` 紀錄，`targetId` 為車輛 id、`targetLabel` 為更新後車牌

### Requirement: 刪除車輛

系統 SHALL 在每列提供「刪除」按鈕，點擊後跳出確認 Dialog，確認後呼叫 `DELETE /api/vehicles/:id`；MSW 端 SHALL 在成功回應前寫入一筆 `action: 'vehicle.delete'` 活動紀錄。

#### Scenario: 確認刪除寫入紀錄
- **WHEN** 使用者於確認 Dialog 點擊「確認」，API 回傳 204
- **THEN** MSW 端 SHALL 寫入一筆 `vehicle.delete` 紀錄，`targetId` 為被刪除車輛 id、`targetLabel` 為被刪除前的車牌

#### Scenario: 取消刪除不寫入
- **WHEN** 使用者於確認 Dialog 點擊「取消」
- **THEN** 系統 SHALL NOT 發出 DELETE 請求，亦 SHALL NOT 寫入活動紀錄
