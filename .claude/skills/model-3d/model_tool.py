#!/usr/bin/env python3
"""Otto2 遊戲角色（race/m/*.json）的 3D 工具，用 Blender 在背後處理，不用開 Blender 視窗。
  info   <模型.json>...                      看有幾個三角形、貼圖多大、檔案多大
  look   <模型.json|glb|blend> <圖.png>      前、側、後三個角度拍照
  out    <模型.json> <輸出.glb|.blend>        拿出來修（Meshy、Blender 都能開）
  slim   <模型.json> <輸出.json> --tris 8000  減面，貼圖不變
  into   <模型.glb> <輸出.json> [--tris 12000] [--tex 512]  把 Meshy 等做好的模型變成遊戲用的格式
需要：pip install bpy pillow（bpy 要配對應的 Python 版本，Blender 5.3 是 3.13）"""
import argparse, base64, io, json, math, pathlib, sys, tempfile, warnings
warnings.filterwarnings("ignore", category=DeprecationWarning)
import numpy as np
import bpy
from mathutils import Matrix, Vector
S = 8000                                   # race/art.js 的比例：整數 ÷ 8000＝公尺
dec = lambda s, t: np.frombuffer(base64.b64decode(s), t)
enc = lambda a: base64.b64encode(a.tobytes()).decode()
UP = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))   # 遊戲 Y 朝上 → Blender Z 朝上

def clear(): bpy.ops.wm.read_factory_settings(use_empty=True)
def load_json(f):
    from PIL import Image
    obs = []
    for n, o in enumerate(json.load(open(f))):
        p = dec(o["p"], "<i2").reshape(-1, 3) / S; i = dec(o["i"], "<u2").reshape(-1, 3)
        me = bpy.data.meshes.new(f"part{n}"); me.from_pydata([UP @ Vector(v) for v in p.tolist()], [], i.tolist())
        ob = bpy.data.objects.new(f"part{n}", me); bpy.context.collection.objects.link(ob)
        m = bpy.data.materials.new(f"mat{n}"); m.use_nodes = True; nt = m.node_tree; b = next(x for x in nt.nodes if x.type == "BSDF_PRINCIPLED"); b.inputs["Roughness"].default_value = .9
        li = np.empty(len(me.loops), "i4"); me.loops.foreach_get("vertex_index", li)
        if "t" in o:
            uv = dec(o["u"], "<u2").reshape(-1, 2) / 65535
            if o.get("k"): uv = uv * np.array(o["k"][2:]) + np.array(o["k"][:2])
            uv = uv[li].copy(); uv[:, 1] = 1 - uv[:, 1]
            me.uv_layers.new(name="UVMap").data.foreach_set("uv", uv.astype("f4").ravel())
            t = pathlib.Path(tempfile.mkdtemp()) / f"tex{n}.png"; Image.open(io.BytesIO(base64.b64decode(o["t"].split(",", 1)[1]))).convert("RGBA").save(t)
            im = bpy.data.images.load(str(t)); im.pack(); x = nt.nodes.new("ShaderNodeTexImage"); x.image = im; nt.links.new(x.outputs["Color"], b.inputs["Base Color"])
        else:
            c = dec(o["c"], "u1").reshape(-1, 3) / 255; c = np.hstack([c ** 2.1, np.ones((len(c), 1))])
            a = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT"); a.data.foreach_set("color", c.astype("f4").ravel())
            x = nt.nodes.new("ShaderNodeVertexColor"); x.layer_name = "Col"; nt.links.new(x.outputs["Color"], b.inputs["Base Color"])
        me.materials.append(m); me.update(); obs.append(ob)
    return obs
def load(f):
    clear(); f = str(f)
    if f.endswith(".json"): return load_json(f)
    if f.endswith(".blend"): bpy.ops.wm.open_mainfile(filepath=f)
    else: bpy.ops.import_scene.gltf(filepath=f)
    return [o for o in bpy.data.objects if o.type == "MESH"]
def tris(obs):
    n = 0
    for o in obs: o.data.calc_loop_triangles(); n += len(o.data.loop_triangles)
    return n
def reduce(obs, want):
    have = tris(obs)
    if not want or have <= want: return
    for o in obs:
        bpy.context.view_layer.objects.active = o
        w = o.modifiers.new("w", "WELD"); w.merge_threshold = 1e-5          # 先把貼圖接縫的點黏起來，減面才不會裂開
        d = o.modifiers.new("d", "DECIMATE"); d.ratio = want / have; d.use_collapse_triangulate = True
        for m in ("w", "d"): bpy.ops.object.modifier_apply(modifier=m)
def part(ob):
    """一個零件 → 位置、三角形、貼圖座標（接縫的點拆開）"""
    me = ob.data; me.calc_loop_triangles(); T = np.array([t.loops[:] for t in me.loop_triangles], "i4")
    li = np.empty(len(me.loops), "i4"); me.loops.foreach_get("vertex_index", li)
    co = np.empty(len(me.vertices) * 3, "f4"); me.vertices.foreach_get("co", co); M = np.array(UP.transposed().to_4x4() @ ob.matrix_world)
    co = co.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
    uv = np.zeros(len(me.loops) * 2, "f4")
    if me.uv_layers: me.uv_layers.active.data.foreach_get("uv", uv)
    uv = uv.reshape(-1, 2); uv[:, 1] = 1 - uv[:, 1]
    return co[li], T, uv
def pack(p, T, uv):
    if uv.min() < -.001 or uv.max() > 1.001: uv = uv - np.floor(uv)
    if abs(p).max() * S > 32767: sys.exit("模型太大，超過遊戲格式能放的 4 公尺")
    P = np.round(p * S).astype("<i2"); U = np.round(np.clip(uv, 0, 1) * 65535).astype("<u2")
    k, inv = np.unique(np.hstack([P.astype("i4"), U.astype("i4")]), axis=0, return_inverse=True)
    if len(k) > 65535: sys.exit(f"點太多（{len(k)}），請把 --tris 調小")
    return dict(p=enc(k[:, :3].astype("<i2")), i=enc(inv.reshape(-1)[T].astype("<u2")), u=enc(k[:, 3:].astype("<u2")))
def size(f):
    d = json.load(open(f)); return sum(len(dec(o["i"], "<u2")) // 3 for o in d), pathlib.Path(f).stat().st_size
def look(obs, png):
    sc = bpy.context.scene; pts = [o.matrix_world @ Vector(c) for o in obs for c in o.bound_box]
    lo = Vector(map(min, *pts)); hi = Vector(map(max, *pts)); c = (lo + hi) / 2; r = (hi - lo).length
    sc.render.engine = "CYCLES"; sc.cycles.samples = 12; sc.cycles.use_denoising = False; sc.render.resolution_x = sc.render.resolution_y = 480
    sc.view_settings.view_transform = "Standard"; w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    bg = next(x for x in w.node_tree.nodes if x.type == "BACKGROUND"); bg.inputs[0].default_value = (.95, .9, .82, 1); bg.inputs[1].default_value = .8
    l = bpy.data.objects.new("l", bpy.data.lights.new("l", "SUN")); l.data.energy = 2; l.rotation_euler = (.7, .2, .5); sc.collection.objects.link(l)
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); cam.data.type = "ORTHO"; cam.data.ortho_scale = r * .95; sc.collection.objects.link(cam); sc.camera = cam
    from PIL import Image
    ims = []
    for a in (-90, -20, 90):
        v = Vector((math.cos(math.radians(a)), math.sin(math.radians(a)), .25)); cam.location = c + v * r * 2; cam.rotation_euler = (-v).to_track_quat("-Z", "Y").to_euler()
        f = pathlib.Path(tempfile.mkdtemp()) / "a.png"; sc.render.filepath = str(f); bpy.ops.render.render(write_still=True); ims.append(Image.open(f).convert("RGB"))
    o = Image.new("RGB", (1440, 480)); [o.paste(i, (n * 480, 0)) for n, i in enumerate(ims)]; o.save(png)

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("what", choices=["info", "look", "out", "slim", "into"]); ap.add_argument("files", nargs="+")
    ap.add_argument("--tris", type=int, default=0); ap.add_argument("--tex", type=int, default=512); a = ap.parse_args(); F = a.files
    if a.what == "info":
        for f in F: n, b = size(f); print(f"{pathlib.Path(f).stem:12} {n:6} 個三角形  {b/1024:6.0f} KB")
    elif a.what == "look": look(load(F[0]), F[1]); print("已拍照", F[1])
    elif a.what == "out":
        load(F[0]); f = str(pathlib.Path(F[1]).resolve())
        bpy.ops.wm.save_as_mainfile(filepath=f) if f.endswith(".blend") else bpy.ops.export_scene.gltf(filepath=f, export_format="GLB"); print("已輸出", F[1])
    elif a.what == "slim":
        src = json.load(open(F[0]))
        if any("t" not in o for o in src): sys.exit("這隻是用點上色、沒有貼圖的，這個工具不減它")
        if any(o.get("k") for o in src): sys.exit("這隻的貼圖有特別裁切，這個工具不減它")
        obs = load(F[0]); reduce(obs, a.tris or 8000); res = []
        for s, ob in zip(src, obs): res.append({**s, **pack(*part(ob))})      # 貼圖、眼睛等其他設定照舊
        json.dump(res, open(F[1], "w"), separators=(",", ":")); print("原本 %d 個三角形 %d KB → 現在 %d 個 %d KB" % (size(F[0])[0], size(F[0])[1] // 1024, size(F[1])[0], size(F[1])[1] // 1024))
    else:
        from PIL import Image
        obs = load(F[0]); reduce(obs, a.tris or 12000); res = []
        pts = [o.matrix_world @ Vector(c) for o in obs for c in o.bound_box]; lo = Vector(map(min, *pts)); hi = Vector(map(max, *pts))
        k = 1 / max(hi - lo); mid = np.array([(lo.x + hi.x) / 2, lo.z, -(lo.y + hi.y) / 2])      # 置中、腳踩地、最長邊 1 公尺
        for ob in obs:
            if any(len(m.data.materials) > 1 for m in [ob]): sys.exit("一個零件用了好幾種材質，請先在 Blender 合成一張貼圖")
            im = next((n.image for m in ob.data.materials if m and m.use_nodes for n in m.node_tree.nodes if n.type == "TEX_IMAGE" and any(l.to_socket.name == "Base Color" for l in n.outputs[0].links)), None)
            if not im: sys.exit(f"{ob.name} 找不到顏色貼圖")
            t = pathlib.Path(tempfile.mkdtemp()) / "t.png"; im.filepath_raw = str(t); im.file_format = "PNG"; im.save()
            b = io.BytesIO(); q = Image.open(t).convert("RGB"); q.thumbnail((a.tex, a.tex)); q.save(b, "WEBP", quality=82)
            p, T, uv = part(ob); res.append({**pack((p - mid) * k, T, uv), "t": "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()})
        json.dump(res, open(F[1], "w"), separators=(",", ":")); print("完成：%d 個三角形，%d KB" % (size(F[1])[0], size(F[1])[1] // 1024))
