# Otto2 線上預約頁
- 客人真正打開的是 `index.html`。推上 `main` 就直接上線。
- 改到會影響預約或付款的地方，推上去前一定要用 `verify` skill 驗收，沒過不要上線。
- 送出預約走 otto2-notify 的 `/liff/book`（伺服器再算一次名額），不要改回直接寫資料庫，那邊會鎖起來。
- 沒確定存進預約表，畫面絕對不能讓客人以為已經約好。
- 改到遊戲（`race/`、`cny-*`、`jump` 等）：推上去前用 `game-check` skill 自動試玩，改前改後各跑一次比數字。大熊不用特別提醒。
- 動到 3D 角色（`race/m/`）：用 `model-3d` skill，Blender 在雲端跑，不用開他的電腦。
