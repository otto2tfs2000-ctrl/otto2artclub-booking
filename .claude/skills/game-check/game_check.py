#!/usr/bin/env python3
"""Otto2 遊戲自動試玩。全部在假網址裡跑，連線一律擋掉，不會寫進正式資料、不會登入 LINE。
用法：
  python3 game_check.py race [輸出資料夾] [--n 8] [--tracks 0,1,2] [--lv 0,1,2]   畫框大賽車：難度、擁擠、負擔、重玩、觸控
  python3 game_check.py page <檔名.html> [輸出資料夾]                              其他遊戲頁：亂點最多 200 下找錯誤
需要：pip install playwright && playwright install chromium；three.js 第一次會用 npm 抓（版本照各頁寫的）
結束碼 0＝沒有壞掉的地方，1＝有 ❌。⚠️ 是數字提醒，要人判斷。"""
import argparse, json, mimetypes, pathlib, re, statistics as st, subprocess, sys, tempfile, time
from urllib.parse import urlparse, unquote
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[3]
CACHE = pathlib.Path(tempfile.gettempdir()) / "otto2-npm"
HOST = "https://game.test/"
TRACKS, LEVELS, CTL = ["場地0", "場地1", "場地2", "場地3", "場地4", "場地5", "場地6"], ["輕鬆", "適中", "微難"], ["左右鍵", "手指", "方向盤"]
bad, warn = [], []
def no(s): bad.append(s); print("❌", s)
def hm(s): warn.append(s); print("⚠️", s)
def ok(s): print("✅", s)

def npm(pkg, ver, rel):
    """jsdelivr 的檔案改從 npm 拿，測試時不碰外面的網路"""
    d = CACHE / f"{pkg}-{ver}"
    if not (d / "package").is_dir():
        d.mkdir(parents=True, exist_ok=True)
        tgz = subprocess.run(["npm", "pack", "--silent", f"{pkg}@{ver}"], cwd=d, capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1]
        subprocess.run(["tar", "xzf", tgz], cwd=d, check=True)
    f = d / "package" / rel
    return f.read_bytes() if f.is_file() else None

class Phone:
    def __init__(self, browser, w=390, h=760, seed=7):
        self.errors, self.missing, self.blocked, self.offline = [], [], set(), 0
        self.ctx = browser.new_context(viewport=dict(width=w, height=h), is_mobile=True, has_touch=True, locale="zh-TW",
                                       timezone_id="Asia/Taipei", service_workers="block")
        self.ctx.route("**/*", self.net)
        self.ctx.route_web_socket(re.compile(".*"), lambda ws: None)      # 連線對戰走另一種連線：接到假的，不會連出去
        p = self.p = self.ctx.new_page(); p.set_default_timeout(120000)
        # 固定亂數，同一版程式每次跑出來的數字才會一樣
        p.add_init_script("{let s=%d;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}" % seed)
        p.on("pageerror", self.err)
        p.on("dialog", lambda d: d.dismiss())
    def err(self, e):
        # 只寫「ProgressEvent」的是檔案沒載到：多半是測試時把外面網路擋掉造成的，另外列，不算遊戲壞
        if str(e).strip() in ("ProgressEvent", "Event", "[object ProgressEvent]", "[object Event]", "Failed to fetch"): self.offline += 1
        else: self.errors.append(str(e)[:300])
    def net(self, r):
        u = urlparse(r.request.url)
        if u.scheme in ("data", "blob"): return r.continue_()
        if r.request.url.startswith(HOST):
            f = (ROOT / unquote(u.path).lstrip("/")).resolve()
            if f.is_dir(): f = f / "index.html"
            if f.is_file() and ROOT in f.parents:
                return r.fulfill(body=f.read_bytes(), content_type=mimetypes.guess_type(f.name)[0] or "application/octet-stream",
                                 headers={"last-modified": "Thu, 01 Jan 2026 00:00:00 GMT"})
            self.missing.append(u.path); return r.fulfill(status=404, body="")
        m = re.match(r"/npm/((?:@[^/]+/)?[^@/]+)@([^/]+)/(.+)", u.path) if u.netloc == "cdn.jsdelivr.net" else None
        c = re.match(r"/ajax/libs/three\.js/r(\d+)/(.+)", u.path) if u.netloc == "cdnjs.cloudflare.com" else None
        g = m.groups() if m else ("three", f"0.{c[1]}.0", "build/" + c[2]) if c else None
        if g:
            try: b = npm(*g)
            except Exception: b = None
            if b: return r.fulfill(body=b, content_type="text/javascript", headers={"access-control-allow-origin": "*"})
        self.blocked.add(u.netloc + u.path); r.abort()
    def close(self): self.ctx.close()

PILOT = """([mode,track])=>{ // 跑完一場。mode: idle＝手都不碰；play＝會撿顏料、丟道具、集滿就衝的一般玩家
 const me=rg.cars.find(c=>c.me),N=W.tr.N,P=W.tr.P,pr=c=>c.lap*N+c.i;let n=0,near=0,crowd=0,tot=0,last=0,chg=0,stuck=0,mx=0,hit=0,ps=0,gaps=[];
 const lat=(x,z,i)=>{const a=rg.at(i,0),b=rg.at(i,1);return (x-a[0])*(b[0]-a[0])+(z-a[2])*(b[2]-a[2])};
 while(rg.state!='end'&&n++<15000){
  if(mode=='play'&&n%8==0&&rg.state=='race'){
   let b=null,bd=1e9;for(const c of rg.coins){if(c.off>0)continue;const q=P[me.i],dx=c.x-q.x,dz=c.z-q.z,f=dx*Math.sin(q.a)+dz*Math.cos(q.a);if(f>4&&f<26&&f<bd){bd=f;b=c}}
   let u=b?lat(b.x,b.z,(me.i+Math.round(bd))%N)/Math.max(1,rg.laneW(me.i)):null;
   const bend=Math.atan2(Math.sin(P[(me.i+15)%N].a-P[me.i].a),Math.cos(P[(me.i+15)%N].a-P[me.i].a));
   if(!b&&Math.abs(bend)>.3)u=-Math.sign(bend)*.6;   // 彎道往內靠，會甩尾集氣
   const k=rg.sp.paw;if(k&&(k.ph=='warn'&&k.t>.35||k.ph=='down'))u=-k.sd*.6;    // 看到警告，慢 0.35 秒才閃，跟真人差不多
   if(u!=null)rg.finger(Math.max(-1,Math.min(1,u)));
   if(me.item&&n%64==0)rg.useItem()}
  rg.step(.02);
  if(rg.state=='race'){const g=rg.cars.filter(c=>c!=me).map(c=>Math.abs(pr(c)-pr(me)));if(rg.clock>6){tot++;if(Math.min(...g)<6)near++;if(g.filter(x=>x<14).length>=3)crowd++;
    if(me.v<3){stuck+=.02;mx=Math.max(mx,stuck)}else stuck=0;if(me.spin>0&&!ps)hit++;ps=me.spin>0}
   const r=rg.order().indexOf(me)+1;if(r!=last){if(last&&rg.clock>6)chg++;last=r}}}
 const o=rg.order(),f=o.filter(c=>c!=me)[0];
 return{end:rg.state=='end',rank:o.indexOf(me)+1,time:me.done,lead:Math.round(pr(me)-pr(f)),near:near/tot,crowd:crowd/tot,chg,stuck:mx,hit,coin:me.coin}}"""

READY = 'window.rg&&rg.state=="menu"&&!document.getElementById("wait")'   # 要等「載入中」真的拿掉，太早按開始會被選單蓋回去
def open_race(br, **k):
    ph = Phone(br, **k); p = ph.p
    p.goto(HOST + "race/index.html"); p.wait_for_function(READY); p.evaluate("rg.stop()"); return ph
def grid(ph, t, k=0, w=0):
    p = ph.p; p.evaluate(f"rg.pick({t},{k},{w})"); p.evaluate("rg.start()")
    p.wait_for_function('rg.state=="intro"&&!document.body.classList.contains("load")'); p.evaluate("rg.skip()")

def race(br, out, a):
    tr = [int(x) for x in a.tracks.split(",")]; lv = [int(x) for x in a.lv.split(",")]; rows = []
    print("\n— 難度與擁擠 —（idle＝完全不碰手機；play＝會撿顏料、丟道具的一般玩家）")
    for l in lv:
        ph = open_race(br); ph.p.evaluate(f"localStorage.setItem('race-lv','{l}');localStorage.setItem('race-ctl','1')"); ph.p.reload()
        ph.p.wait_for_function(READY); ph.p.evaluate("rg.stop();rg.ctl(1)")
        for t in tr:
            for mode in ("idle", "play"):
                rs = []
                for i in range(a.n if mode == "play" else max(3, a.n // 2)):
                    grid(ph, t, i % 6); rs.append(ph.p.evaluate(PILOT, [mode, t]))
                if not all(r["end"] for r in rs): no(f"場地{t} {LEVELS[l]} {mode}：有比賽跑不完")
                d = [r for r in rs if r["end"]]
                if not d: continue
                f = lambda k: st.mean(r[k] for r in d)
                row = dict(track=t, lv=LEVELS[l], mode=mode, n=len(d), rank=round(f("rank"), 1), win=round(sum(r["rank"] == 1 for r in d) / len(d), 2),
                           time=round(f("time"), 1), near=round(f("near"), 2), crowd=round(f("crowd"), 2), chg=round(f("chg"), 1), hit=round(f("hit"), 1), coin=round(f("coin")), stuck=round(max(r["stuck"] for r in d), 1))
                rows.append(row); print("  場地{track} {lv} {mode:4} 平均第{rank}名 第一名率{win:.0%} {time}秒 貼車{near:.0%} 擠成一團{crowd:.0%} 換名次{chg}次 被打{hit}次 撿{coin}滴 最久卡住{stuck}秒".format(**row))
        if ph.errors: no(f"{LEVELS[l]}：程式錯誤 {sorted(set(ph.errors))[:3]}")
        ph.close()
    idle = {(r["track"], r["lv"]): r for r in rows if r["mode"] == "idle"}
    for r in rows:
        w = f"場地{r['track']} {r['lv']}"
        if r["mode"] == "idle" and r["win"] > .34: hm(f"{w}：完全不碰手機也有 {r['win']:.0%} 拿第一，太簡單")
        if r["mode"] == "play" and r["coin"] < idle[r["track"], r["lv"]]["coin"]: print(f"ℹ️ {w}：機器人撿得比放著不管還少，它沒玩好，這場地的難度不能用它判斷")
        elif r["mode"] == "play" and r["win"] < .25: hm(f"{w}：會玩的人也只有 {r['win']:.0%} 拿第一，偏難")
        if r["crowd"] > .25: hm(f"{w} {r['mode']}：{r['crowd']:.0%} 的時間有三台以上擠在身邊，手機上會看不清楚")
        if r["stuck"] > 4: hm(f"{w} {r['mode']}：有一場卡住 {r['stuck']} 秒")
    print("\n— 畫面負擔 —（一格要畫幾次、幾個三角形。這是跟自己比的數字，不是手機實際順不順）")
    ph = open_race(br); load = []
    for t in tr:
        grid(ph, t); v = ph.p.evaluate("""()=>{for(let i=0;i<300&&rg.state!='race';i++)rg.step(.02);const o=[];for(let k=0;k<16;k++){rg.put(Math.floor(W.tr.N*(k+.5)/16));for(let j=0;j<3;j++)rg.frame(.016);o.push(rg.info().slice(0,2))}rg.put(30);for(let j=0;j<20;j++)rg.frame(.016);return o}""")
        ph.p.screenshot(path=str(out / f"race-t{t}.png"))
        load.append(dict(track=t, calls=max(x[0] for x in v), tris=max(x[1] for x in v))); print(f"  場地{t}：最多畫 {load[-1]['calls']} 次、{load[-1]['tris']//1000} 千個三角形")
    md = st.median(x["tris"] for x in load); mc = st.median(x["calls"] for x in load)
    for x in load:
        if len(load) > 2 and (x["tris"] > md * 1.5 or x["calls"] > mc * 1.5): hm(f"場地{x['track']} 明顯比其他場地重，會頓的話先看這裡")
    print("\n— 連續重玩 —（同一場地重開 6 次，看東西有沒有越積越多）")
    mem = []
    for _ in range(7): grid(ph, tr[0]); ph.p.evaluate("rg.frame(.016)"); mem.append(ph.p.evaluate("rg.info()")[2:])
    print("  幾何／貼圖數量：", mem)
    if mem[-1][0] > mem[2][0] * 1.15 or mem[-1][1] > mem[2][1] * 1.15: hm("重玩之後東西一直增加，玩久會越來越頓")
    else: ok("重玩不會越積越多")
    if ph.errors: no(f"畫面：程式錯誤 {sorted(set(ph.errors))[:3]}")
    if ph.missing: hm(f"找不到檔案：{sorted(set(ph.missing))[:5]}")
    ph.close()
    print("\n— 手指亂來 —（兩指一起按、按住不放、切去 LINE 再回來、轉橫）")
    for c in range(3):
        ph = open_race(br); p = ph.p; p.evaluate(f"rg.ctl({c})"); grid(ph, tr[0]); p.evaluate("()=>{for(let i=0;i<300&&rg.state!='race';i++)rg.step(.02)}")
        cdp = ph.ctx.new_cdp_session(p); T = lambda ty, pts: cdp.send("Input.dispatchTouchEvent", dict(type=ty, touchPoints=[dict(x=x, y=y, id=i) for i, (x, y) in enumerate(pts)]))
        go = lambda n: p.evaluate("n=>{for(let i=0;i<n;i++)rg.step(.02)}", n)
        T("touchStart", [(60, 680)]); T("touchStart", [(60, 680), (330, 680)]); go(50); T("touchMove", [(200, 600), (200, 700)]); go(50); T("touchEnd", []); go(5)
        T("touchStart", [(330, 680)]); go(20); p.evaluate("()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('blur'))}")
        T("touchCancel", []); p.evaluate("()=>{Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('focus'))}")
        p.set_viewport_size(dict(width=760, height=390)); go(30); u = p.evaluate("rg.ui")
        if u["dashOn"] or u["db"] or abs(u["st"]) > .05 or (c == 1 and u["tuU"] is not None): no(f"{CTL[c]}：手指離開後還黏著 {u}")
        elif ph.errors: no(f"{CTL[c]}：程式錯誤 {ph.errors[:2]}")
        elif p.evaluate("rg.state") != "race": no(f"{CTL[c]}：亂按之後比賽斷了")
        else: ok(f"{CTL[c]}：沒有黏住、沒有出錯")
        ph.close()
    (out / "race.json").write_text(json.dumps(dict(balance=rows, load=load, replay=mem, bad=bad, warn=warn), ensure_ascii=False, indent=1))

def page(br, out, f):
    ph = Phone(br); p = ph.p; p.goto(HOST + f); p.wait_for_timeout(5000); p.screenshot(path=str(out / "page-open.png"))
    w = p.evaluate("[document.documentElement.scrollWidth,innerWidth]")
    if w[0] > w[1] + 2: hm(f"畫面比手機寬 {w[0]-w[1]} px，會左右晃")
    n0 = len(ph.errors)
    import random; rnd = random.Random(7)
    t0 = time.time(); n = 0
    while n < 200 and time.time() - t0 < 90:          # 3D 頁在這裡跑得慢，最多點 90 秒
        n += 1
        if not p.url.startswith(HOST + f): p.goto(HOST + f, wait_until="commit"); p.wait_for_timeout(800)   # 點到別頁就回來
        p.touchscreen.tap(rnd.randint(5, 385), rnd.randint(5, 755)); p.wait_for_timeout(40)
    p.screenshot(path=str(out / "page-after.png"))
    if n0: no(f"一打開就出錯：{sorted(set(ph.errors[:n0]))[:3]}")
    if len(ph.errors) > n0: no(f"亂點之後出錯：{sorted(set(ph.errors[n0:]))[:3]}")
    if ph.missing: hm(f"找不到檔案：{sorted(set(ph.missing))[:5]}")
    if ph.offline: print(f"ℹ️ 有 {ph.offline} 次檔案沒載到，測試時外面網路是擋掉的，靠這些檔案的畫面沒測到：{sorted(ph.blocked)[:8]}")
    if not ph.errors: ok(f"打開和亂點 {n} 下都沒有程式錯誤")
    ph.close()

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("what", choices=["race", "page"]); ap.add_argument("rest", nargs="*")
    ap.add_argument("--n", type=int, default=8); ap.add_argument("--tracks", default="0,1,2,3,4,5,6"); ap.add_argument("--lv", default="0,1,2")
    a = ap.parse_args(); r = a.rest[:]; f = r.pop(0) if a.what == "page" else None
    out = pathlib.Path(r[0] if r else tempfile.mkdtemp(prefix="otto2-game-")); out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        br = pw.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist",
                                        "--host-resolver-rules=MAP * ~NOTFOUND"])   # 再加一道：任何網址都查不到，漏網的也連不出去
        try: race(br, out, a) if a.what == "race" else page(br, out, f)
        except Exception as e: no("跑到一半遊戲壞掉，後面的沒測到：" + " ".join(str(e).split())[:260])
        br.close()
    print(f"\n❌ {len(bad)}　⚠️ {len(warn)}　截圖和數字：{out}"); sys.exit(1 if bad else 0)
