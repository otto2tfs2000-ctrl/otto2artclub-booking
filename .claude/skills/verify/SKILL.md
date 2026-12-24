---
name: verify
description: Otto2 預約頁上線前驗收。改到 index.html、或任何會影響客人預約／付款的地方，推上 main 之前和上線之後都要跑。
---
# 預約頁驗收

`main` 一推上去，客人馬上看得到，所以先驗收再推。

## 上線前
1. 跑 `python3 .claude/skills/verify/verify_booking.py <截圖資料夾>`（缺套件：`pip install playwright && playwright install chromium`）。
   它用手機尺寸走完整個流程，連線全部攔下來用假資料回，不會動到正式預約表。
2. 有 ❌ 就不要推，修好再跑。不要為了過關去改鬆測試；規則真的變了（價格規則、付款方式、公休日）才改，並告訴大熊改了哪條。
3. ⚠️ 是已知風險，不擋上線，但要跟大熊提。
4. 打開截圖看：字有沒有被切掉、按鈕有沒有被擋住。
5. 這次改了新功能，就在腳本加一條對應的檢查，至少包含一種「故意弄壞」的情況。

## 上線後
1. 等 GitHub Pages 更新，用瀏覽器開正式頁 https://otto2tfs2000-ctrl.github.io/otto2artclub-booking/index.html?go=ad&c=verify ，右上角版本號要是新的。
2. 走到「填寫聯絡資料」那步就停，看課程、時段、LINE Pay／匯款有沒有出現。**不要按「完成預約」**，那會真的寫進預約表。
3. 腳本用的是假資料，測不到：LINE 登入、真的付款、資料庫權限、LINE 通知。改到這些要明講「還沒實測」。

## 回報給大熊
白話、簡短：改了什麼、幾項過幾項沒過、哪些沒測到，附完成頁截圖。
