---
name: model-3d
description: 用 Blender 處理 Otto2 遊戲的 3D 角色（race/m/*.json，貔貅、虎爺、嘎逼、藝術家等）：看模型、拍三面照、減面變輕、拿出來修、把 Meshy 做好的 GLB 變成遊戲格式。大熊說要修模型、換角色、新角色放進遊戲、模型太重會頓時用。
---
# 3D 角色工具

Blender 在雲端背後跑，不用開大熊的電腦。

## 準備
`python3 -m venv /tmp/bv && /tmp/bv/bin/pip install bpy pillow`，之後用 `/tmp/bv/bin/python` 跑。bpy 每一版只配一個 Python 版本（5.3 配 3.13），裝不起來先看版本。不要把 Blender 本身放進這個庫。

## 指令（T＝.claude/skills/model-3d/model_tool.py）
- `T info race/m/*.json`：每隻幾個面、多大
- `T look race/m/pixiu.json a.png`：前、側、後三面照
- `T slim race/m/gabi.json 新.json --tris 15000`：減面
- `T out race/m/pixiu.json a.glb`（或 `.blend`）：拿出來修
- `T into 新角色.glb 新.json --tris 12000`：Meshy 的 GLB 變遊戲格式（置中、腳踩地、最長邊 1 公尺）

## 規矩
1. 先輸出到別的資料夾，改前改後都 `look`，兩張照片親眼比過才換進 `race/m/`。
2. 檔案換掉後，`race/art.js` 裡 `m/…json?v=` 的版本號要加一，不然客人手機還是舊的。
3. `pixiu`、`pixiuO` 的頭和尾巴是程式從模型切出來的（看 art.js），藝術家的眼睛也是另外加的。減面或換模型後，一定要進遊戲看，不能只看照片。
4. 角色用大熊自己做的那些，不要自己設計新的去換，除非他說要。
5. 換完跑 `game-check`。
