#!/usr/bin/env python3
"""Otto2 預約頁「上線前驗收」：用手機尺寸真的走一遍 index.html。
所有連線都被攔下來用假資料回，不會寫進正式預約表、不會傳 LINE、不會開付款單。
用法：python3 .claude/skills/verify/verify_booking.py [截圖資料夾]
需要：pip install playwright && playwright install chromium
結束碼 0＝全過，1＝有沒過的。"""
import json, mimetypes, pathlib, re, sys, tempfile
from datetime import datetime
from urllib.parse import urlparse, unquote
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[3]
SHOTS = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="otto2-verify-"))
SHOTS.mkdir(parents=True, exist_ok=True)
HOST = "https://booking.test/"
NOW = datetime.fromisoformat("2027-03-10T10:00:00+08:00")       # 固定成週三早上，結果才不會每天不一樣
DAY, TODAY, FULLDAY, MON = "2027/03/12", "2027/03/10", "2027/03/16", "2027/03/15"
GT = "14:00-16:00"                       # 國圖店下午第一場（旗艦是 13:30）
SLOT = "13:30-15:30"
FB_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 [FBAN/FBIOS;FBAV/480.0]"

def row(name, cat, **k):
    r = dict(cat=cat, name=name, desc="測試用", spec="", dur="2小時", img="", sort=1, minAge=0, multi=False, seats=0,
             hourly=0, tier="", grp="mixed", store="both", price=1800, pOrig=1800, pFirst=1400, pMember=1400,
             pair=0, early=0, earlyUntil="", feat=True, ad=True, over="", note="")
    r.update(k); return r
BANK = "測試銀行 000\n帳號 000-TEST-000"
CATALOG = dict(ok=True, live=True, today="2027-03-10", addons=[], notices=[], rows=[
    row("測試主打課", "每月主打", over="加時 1 小時收 800 元。", note="作品要留在教室乾燥兩天，當天不能帶走，兩天後來拿，也可以寄送。"), row("測試大孩子課", "每月主打", minAge=12, sort=2),
    row("測試別的課", "測試類", ad=False, feat=False, sort=3), row("測試籤詩課", "測試類", ad=False, feat=False, store="flagship", sort=9)],
    deposit=[dict(name="LINE Pay 訂金", desc="", amount=900, type="linepay", info="", sort=1),
             dict(name="銀行匯款", desc="", amount=900, type="transfer", info=BANK, sort=2)])

class Run:
    """一個全新的客人。opt 用來模擬各種狀況。"""
    def __init__(self, browser, query="?go=ad&c=fb", **opt):
        self.reqs = []; self.opt, self.writes, self.leaks, self.alerts, self.errors, self.fresh = opt, [], [], [], [], False
        self.ctx = browser.new_context(viewport=dict(width=375, height=740), device_scale_factor=2, is_mobile=True,
                                       has_touch=True, locale="zh-TW", timezone_id="Asia/Taipei", user_agent=FB_UA,
                                       service_workers="block")
        p = self.p = self.ctx.new_page(); p.set_default_timeout(8000)
        p.clock.set_fixed_time(NOW)
        p.on("dialog", lambda d: (self.alerts.append(d.message), d.accept()))
        p.on("pageerror", lambda e: self.errors.append(str(e)))
        self.ctx.route("**/*", self.net)
        p.goto(HOST + "index.html" + query)
    def net(self, r):
        q = r.request; u = urlparse(q.url); path = unquote(u.path); H = {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}
        J = lambda o, s=200: r.fulfill(status=s, content_type="application/json", headers=H, body=json.dumps(o))
        if q.url.startswith(HOST):
            f = (ROOT / path.lstrip("/")).resolve()
            if f.is_file() and ROOT in f.parents:
                return r.fulfill(body=f.read_bytes(), content_type=mimetypes.guess_type(f.name)[0] or "application/octet-stream")
            return r.fulfill(status=404, body="")
        if q.method == "OPTIONS": return r.fulfill(status=204, headers=H)
        if "firebasedatabase.app" in u.netloc:
            if path == "/schedule.json": return J({})
            if q.method != "GET": self.leaks.append(q.method + " " + path)
            return J(None)
        if "otto2-notify" in u.netloc:
            b = json.loads(q.post_data or "{}") if q.method == "POST" else {}
            if path == "/liff/catalog":
                if self.opt.get("cat_down"): return J({"ok": False}, 500)
                d = self.opt.get("dur"); return J(dict(CATALOG, rows=[dict(x, dur=d) for x in CATALOG["rows"]]) if d else CATALOG)
            if path == "/liff/slots":
                if self.opt.get("slots_down"): return J({"ok": False}, 500)
                return J({"ok": True, "used": {FULLDAY: {SLOT: 17}}})
            if path == "/liff/book":             # 預約由伺服器收。reqs＝每次送的編號，writes＝真的存進去的（同編號不重複存）
                self.reqs.append(b["reqId"]); mode = self.opt.get("save", "ok")
                if self.opt.get("snatched"): return J({"ok": False, "code": "full", "error": "這個時段名額剛被約走，請重新選時段。"})
                if self.opt.get("slots_down"): return J({"ok": False, "code": "busy", "error": "現在查不到名額，預約還沒送出，請再按一次。"})
                if mode == "denied": return J({"ok": False, "code": "busy", "error": "預約沒有存進去，請再按一次。"})
                if mode == "offline": return r.abort()
                if self.reqs.count(b["reqId"]) == 1: self.writes.append(b["rec"])
                if mode == "lost" and len(self.reqs) <= 2: return r.abort()      # 其實存進去了，但客人沒收到回應
                return J({"ok": True, "id": "-TESTabcdef"})
            if path == "/liff/guotu":
                if b.get("op") == "book": self.writes.append(b); return J({"ok": True, "id": "gt-TESTabcdef"})
                return J({"ok": True, "days": self.opt.get("gt", {})})
            if path == "/liff/member": return J({"ok": True, "found": False})
            if path == "/liff/hold": return J({"ok": True, "holds": []})
            if path == "/payment/create":
                if self.opt.get("pay_down"): return J({"ok": False}, 500)
                return J({"ok": True, "paymentUrl": "line://pay/TEST", "paymentUrlWeb": "https://pay.test/web"})
            return J({"ok": False}, 404)
        return r.abort()                         # LINE SDK、字型、試算表…一律不連
    def next(self): self.p.locator("#btnNext").click()
    def step(self, t): self.p.wait_for_function("t=>document.getElementById('stepname').textContent.includes(t)", arg=t)
    def shot(self, n): self.p.screenshot(path=str(SHOTS / (n + ".png")), full_page=True)
    def text(self): return self.p.locator("#view").inner_text()
    def course(self, name="測試主打課"): self.p.locator(".card", has_text=name).first.click(position=dict(x=120, y=25))
    def to_calendar(self): self.next(); self.course(); self.next(); self.p.wait_for_selector(".calwrap")
    def day(self, d): return self.p.locator(f'.day[data-d="{d}"]')
    def slot(self, s=SLOT): return self.p.locator(f'.slot[data-s="{s}"]')
    def to_form(self): self.to_calendar(); self.day(DAY).click(); self.slot().click(); self.next(); self.p.wait_for_selector("#fName")
    def fill(self, phone="0912345678"): self.p.fill("#fName", "驗收測試"); self.p.fill("#fPhone", phone)
    def book(self, dep=None):
        self.to_form(); self.fill()
        if dep: self.p.locator(".dopt", has_text=dep).click()
        self.next()
    def settle(self):                            # 等到完成頁、警告，或 6 秒都沒反應
        for _ in range(60):
            if self.alerts or self.p.locator(".done").count(): return
            self.p.wait_for_timeout(100)
    def wide(self): return self.p.evaluate("document.documentElement.scrollWidth-innerWidth")

CHECKS = []
def check(title, warn=False):
    return lambda f: CHECKS.append((title, warn, f))
def must(ok, why):
    if not ok: raise AssertionError(why)

@check("改對檔案：客人開的是 index.html，沒有另一份 liff-index.html")
def _(b):
    must((ROOT / "index.html").is_file(), "找不到 index.html")
    must(not (ROOT / "liff-index.html").exists(), "又出現 liff-index.html，改到這份客人看不到")

@check("臉書廣告 → LINE Pay：一次約完，有付款按鈕")
def _(b):
    r = Run(b); r.shot("1-人數"); must(r.wide() <= 0, "人數頁左右超出手機畫面")
    r.next(); r.shot("2-課程"); must(r.wide() <= 0, "課程頁左右超出手機畫面")
    r.course(); r.next(); r.p.wait_for_selector(".calwrap"); r.day(DAY).click(); r.shot("3-時段")
    must(r.wide() <= 0, "時段頁左右超出手機畫面")
    r.slot().click(); r.next(); r.fill(); r.shot("4-資料"); must(r.wide() <= 0, "資料頁左右超出手機畫面")
    must({"LINE Pay", "銀行匯款"} == {x.strip() for x in r.p.locator(".dopt b").all_inner_texts()}, "付款方式不是剛好 LINE Pay＋匯款")
    r.next(); r.p.wait_for_selector(".done"); r.shot("5-完成-LINEPay")
    must(len(r.writes) == 1, f"寫了 {len(r.writes)} 筆預約"); w = r.writes[0]
    must((w["date"], w["slot"], w["customer"]["phone"], w["status"]) == (DAY, SLOT, "0912345678", "unpaid"), "存進去的日期／時段／電話／狀態不對")
    must(w.get("adLink") == "fb" and w.get("via") == "fb", "沒記到是臉書廣告來的")
    must(w["total"] == 1400, f"新客體驗價應為 1400，實際 {w['total']}")
    must(r.p.locator('.paybtn[href="https://pay.test/web"]').count() == 1, "沒有網頁版 LINE Pay 按鈕")
    must("付好訂金，位子才會正式保留" in r.text(), "沒說清楚付訂金才保留")
    must(not r.errors, "網頁程式錯誤：" + "；".join(r.errors)); must(not r.leaks, "意外寫入：" + str(r.leaks))

@check("廣告頁課程卡：沒選的只留重點，點開才有超時費，而且不會被下面按鈕擋住")
def _(b):
    r = Run(b); r.next(); r.p.wait_for_selector(".card")
    must(r.p.locator(".cinfo").count() == 0, "還沒選就把說明全攤開，字太多")
    # 故意弄壞：把卡片捲到剛好貼著下面的按鈕列再點
    r.p.add_style_tag(content="#list{padding:900px 0}")
    r.p.evaluate("()=>{const c=document.querySelector('.card'),f=document.querySelector('footer');window.scrollBy(0,c.getBoundingClientRect().bottom-f.getBoundingClientRect().top+4)}")
    r.course(); r.p.wait_for_selector(".card.sel .cinfo")
    box = r.p.evaluate("()=>[document.querySelector('.card.sel .cinfo').getBoundingClientRect().bottom,document.querySelector('footer').getBoundingClientRect().top,document.querySelector('.card.sel').getBoundingClientRect().top,document.querySelector('header').getBoundingClientRect().bottom]")
    must(box[0] <= box[1], f"點開的說明被下面按鈕擋住 {box}"); must(box[2] >= min(box[3], 0), f"卡片上緣被標題蓋住 {box}")
    r.shot("8-點開課程")

@check("臉書廣告 → 銀行匯款：完成頁看得到帳號和末五碼說明")
def _(b):
    r = Run(b); r.book("銀行匯款"); r.p.wait_for_selector(".done"); r.shot("6-完成-匯款")
    must("000-TEST-000" in r.text(), "沒出現匯款帳號"); must("末五碼" in r.text(), "沒叫客人回傳末五碼")
    must(r.writes[0]["deposit"]["method"] == "transfer", "付款方式存錯")

@check("約滿的時段、當天：都按不下去")
def _(b):
    r = Run(b); r.to_calendar(); must(r.day(TODAY).is_disabled(), "廣告頁可以約當天")
    r.day(FULLDAY).click(); must(r.slot().is_disabled() and "額滿" in r.slot().inner_text(), "約滿的時段還能選"); r.shot("7-額滿")

@check("長課（2.5～4 小時）下午一律 13:30 開始，不會往前拉到 13:00；存進去的時間也對")
def _(b):
    for dur, end in (("2.5小時", "16:00"), ("3小時", "16:30"), ("2.5", "16:00"), ("4小時", "17:30")):
        r = Run(b, dur=dur); r.to_calendar()
        for d in ("2027/03/12", "2027/03/13", "2027/03/15"):        # 五、六、一
            r.day(d).click(); t = r.p.locator(".slotrow").inner_text()
            must("13:00-" not in t and f"13:30-{end}" in t, f"{dur} {d} 時段不對：{t}")
        if dur == "2.5小時": r.day("2027/03/13").click(); r.shot("9-長課週六時段")
        r.slot().click(); r.next(); r.p.wait_for_selector("#fName"); r.fill(); r.next(); r.p.wait_for_selector(".done")
        must(r.writes[0]["actualTime"] == f"13:30-{end}" and not r.writes[0].get("earlyArrival"), f"{dur} 存成 {r.writes[0]['actualTime']}")

@check("沒填電話、電話打錯：不能送出")
def _(b):
    r = Run(b); r.to_form(); n = r.p.locator("#btnNext"); r.p.fill("#fName", "驗收測試"); must(n.is_disabled(), "沒電話也能送")
    for bad in ("091234567", "12345678", "09123456789"):
        r.p.fill("#fPhone", bad); must(n.is_disabled(), f"電話 {bad} 也能送")

@check("孩子沒選年齡不能往下；年紀不到的課不會出現")
def _(b):
    r = Run(b); r.p.locator('[data-p="k+"]').click(); must(r.p.locator("#btnNext").is_disabled(), "沒選年齡也能往下")
    r.p.locator('[data-p="a-"]').click(); r.p.select_option('[data-age="0"]', "5"); r.next(); r.p.wait_for_selector(".card")
    must(r.p.locator(".card", has_text="測試大孩子課").count() == 0, "5 歲看得到 12 歲的課")

@check("填資料時位子被別人約走：不送出，請客人重選")
def _(b):
    r = Run(b, snatched=True); r.book(); r.settle()
    must(not r.writes, "超收了一筆"); must(r.alerts and "約走" in r.alerts[0], "沒告訴客人位子沒了")
    r.p.wait_for_selector(".calwrap"); must(r.p.locator(".done").count() == 0, "位子沒了卻顯示登記完成")

@check("連按兩下「完成預約」：只會有一筆")
def _(b):
    r = Run(b); r.to_form(); r.fill(); r.p.evaluate("()=>{const b=document.getElementById('btnNext');b.click();b.click()}")
    r.p.wait_for_selector(".done"); must(len(r.writes) == 1, f"寫了 {len(r.writes)} 筆")

@check("送出後斷線、再按一次：不會變兩筆")
def _(b):
    r = Run(b, save="lost"); r.book(); r.settle(); must(r.alerts and "還沒約好" in r.alerts[0], "斷線時沒說明")
    r.next(); r.p.wait_for_selector(".done"); must(len(set(r.reqs)) == 1 and len(r.writes) == 1, f"變成 {len(r.writes)} 筆")

@check("LINE Pay 開不了：預約還在，並請客人找小編")
def _(b):
    r = Run(b, pay_down=True); r.book(); r.p.wait_for_selector(".done"); must("私訊小編" in r.text(), "付款壞掉時沒說怎麼辦")

for mode, name in (("denied", "資料庫拒收"), ("offline", "送出時斷線")):
    @check(f"{name}：不能顯示「登記完成」，要請客人再送一次")
    def _(b, mode=mode):
        r = Run(b, save=mode); r.book(); r.settle(); r.shot("8-存失敗-" + mode)
        must(r.p.locator(".done").count() == 0, "沒存進去卻顯示「登記完成」，客人會白跑一趟")
        must(r.alerts, "沒存進去，畫面卻沒有任何說明")
        must(r.p.locator("#btnNext").is_enabled(), "客人不能再送一次")
        must(r.p.input_value("#fPhone") == "0912345678", "客人填好的資料不見了")

@check("送出前查不到名額（伺服器沒回）：不該當成有位")
def _(b):
    r = Run(b, slots_down=True); r.book(); r.settle(); must(not r.writes, "查不到名額時照樣收下預約，可能超收"); must(r.alerts and r.p.locator(".done").count() == 0, "沒約好卻沒說明")

@check("官方 LINE 一般預約 → 旗艦店：走得完")
def _(b):
    r = Run(b, "?go=book"); r.p.locator('[data-store="flagship"]').click(); r.book("銀行匯款"); r.p.wait_for_selector(".done")
    must(len(r.writes) == 1 and "adLink" not in r.writes[0], "一般預約被記成廣告來的或沒存到")

@check("國圖店：走得完，週一不能約，不會存到旗艦店")
def _(b):
    r = Run(b, "?go=book"); r.p.locator('[data-store="guotu"]').click(); r.to_calendar(); must(r.day(MON).is_disabled(), "國圖店週一可以約")
    r.day(DAY).click(); r.slot(GT).click(); r.next(); r.p.wait_for_selector("#fName"); r.fill(); r.p.locator(".dopt", has_text="銀行匯款").click(); r.next()
    r.p.wait_for_selector(".done"); must(len(r.writes) == 1 and r.writes[0].get("op") == "book", "國圖預約沒存到國圖預約表")

@check("國圖臉書 AI 的連結 ?go=guotu：直接是國圖店、切不到旗艦，位子只看國圖的預約表，存也只存國圖")
def _(b):
    gt = {DAY: [5, 2, -1], FULLDAY: [5, 0, 5]}          # 旗艦的 FULLDAY 下午是滿的；國圖這天下午也填 0，DAY 下午二沒排課
    for u in ("?go=guotu", "?liff.state=%3Fgo%3Dguotu"):
        r = Run(b, u, gt=gt); r.p.locator("#btnNext").wait_for(); r.p.wait_for_selector('[data-p="a+"]')
        must("國圖店" in r.text() and "五權南路" in r.text(), "一打開不是國圖店"); must(r.p.locator("#swStore").count() == 0 and r.p.locator('[data-store="flagship"]').count() == 0, "可以切到旗艦店")
        r.shot("國圖直達"); r.next(); r.p.locator(".card").first.wait_for(); must(r.p.locator(".card", has_text="測試籤詩課").count() == 0, "看得到旗艦才有的課")
        r.course(); r.next(); r.p.wait_for_selector(".calwrap"); must(r.day(MON).is_disabled(), "週一可以約")
        r.day(FULLDAY).click(); must(r.slot(GT).is_disabled(), "國圖滿了還能約"); r.day(DAY).click(); must(r.slot("16:00-18:00").count() == 0, "沒排課的時段還看得到"); r.shot("國圖直達-時段")
        r.slot(GT).click(); r.next(); r.p.wait_for_selector("#fName"); r.fill(); r.p.locator(".dopt", has_text="銀行匯款").click(); r.next(); r.p.wait_for_selector(".done")
        must(len(r.writes) == 1 and r.writes[0].get("op") == "book" and not r.reqs, "沒有只存到國圖預約表"); must(not r.errors, r.errors)
    r = Run(b, "?go=guotu"); r.p.wait_for_selector('[data-p="a+"]'); r.p.evaluate("setStep(0)"); r.p.locator("#hmBook").click(); must(r.p.locator('[data-store="flagship"]').count() == 0 and "國圖店" in r.text(), "回首頁再進來變成可以選旗艦")
    r = Run(b, "?go=guotu", cat_down=True); r.p.wait_for_function("document.getElementById('view').innerText.includes('讀不到')", timeout=12000); must(r.p.locator(".card").count() == 0, "課程讀不到卻拿旗艦的充數")

@check("國圖下午是 14:00（沒有 13:30），2.5 小時的課不吃掉 16:00 那場，過年那天點不到")
def _(b):
    for dur, want in (("2-2.5小時", None), ("3小時", "16:00-18:00")):
        r = Run(b, "?go=guotu", dur=dur, gt={DAY: [5, 5, 5], FULLDAY: [-1, -1, -1]}); r.p.wait_for_selector('[data-p="a+"]'); r.to_calendar()
        must(r.day(FULLDAY).is_disabled(), "過年休假那天點得到"); r.day(DAY).click(); must(r.slot("13:30-15:30").count() == 0, "國圖還有 13:30"); r.shot("國圖下午-" + dur)
        r.slot(GT).click(); r.next(); r.p.wait_for_selector("#fName"); must("13:30" not in r.p.locator("body").inner_text(), "國圖被提早到 13:30")
        r.fill(); r.p.locator(".dopt", has_text="銀行匯款").click(); r.next(); r.p.wait_for_selector(".done"); w = r.writes[0]
        must(w["slot"] == GT and (w.get("slot2") or None) == want and "13:30" not in w["note"], str(w))

@check("開運籤帶課進來：翻到那一類、排第一張，一路約得完")
def _(b):
    r = Run(b, "?go=book&want=%E6%B8%AC%E8%A9%A6%E7%B1%A4%E8%A9%A9%E8%AA%B2"); r.p.locator('[data-store="guotu"]').wait_for()
    r.p.wait_for_function("document.querySelector('[data-store=guotu]').textContent.includes('這間沒有開')")
    must("這間沒有開" not in r.p.locator('[data-store="flagship"]').inner_text(), "旗艦店也被標成沒開")
    r.p.locator('[data-store="flagship"]').click(); r.next(); c = r.p.locator(".card").first; c.wait_for()
    must("測試籤詩課" in c.inner_text() and "虎爺幫你挑的" in c.inner_text(), "那堂課沒有排第一張"); r.shot("開運籤帶課")
    r.p.locator(".tab", has_text="每月主打").click(); must(r.p.locator(".card", has_text="測試主打課").count() == 1, "換不到別的分類")
    r.p.locator(".tab", has_text="測試類").click(); r.course("測試籤詩課"); r.next(); r.p.wait_for_selector(".calwrap"); must(not r.errors, r.errors)

@check("開運籤帶的課下架了、或網址被亂改：照平常選課，不會壞掉")
def _(b):
    for w in ("%E6%B2%92%E9%80%99%E5%A0%82", "%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E", ""):
        r = Run(b, "?go=book&want=" + w); r.p.locator('[data-store="flagship"]').click(); r.next(); r.p.locator(".card").first.wait_for()
        must("虎爺" not in r.text() and "這間沒有開" not in r.text() and not r.errors and not r.alerts, "不該有虎爺標記或錯誤")

@check("首頁：《坐下，聊花》的按鈕下架了，別場活動的按鈕還在，餐敘舊連結照樣開問卷")
def _(b):
    r = Run(b, "?go=book"); r.p.locator('[data-store="flagship"]').wait_for()
    h = r.p.evaluate("""()=>{ const m=(id,title,date)=>({id,title,date,meals:[],me:null});
      myTrips=[m("evold1","坐下，聊花","2026-12-19"),m("evnew1","下一場活動","2027-05-01")];
      renderHome(); return [document.getElementById("hmTrip").innerText, document.querySelector("#hmTrip .tp-btn").getAttribute("onclick"), tripSvUrl(myTrips[0])] }""")
    must("聊花" not in h[0], "首頁還看得到坐下聊花"); must("下一場活動" in h[0] and h[1] == "tripOpen(1)", "別場活動的按鈕不見或點到別場")
    must("/party/p/evold1?sv=1" in h[2], "問卷連結壞了"); r.shot("首頁活動按鈕"); must(not r.errors, r.errors)

@check("跨年煙火連結 ?go=fire：直接進放煙火（LINE 包過的網址也認得）；一般預約連結不會被帶走")
def _(b):
    for u in ("?go=fire", "?liff.state=%3Fgo%3Dfire"):
        r = Run(b, u); r.p.wait_for_url("**/cny-fire.html?c=otto2*", wait_until="commit")
    r = Run(b, "?go=book"); r.p.locator('[data-store="flagship"]').wait_for(); must("cny-fire" not in r.p.url and not r.errors, "預約連結被帶走了")

@check("首頁：百島春燈的圖上看得到「進島放煙火」，點煙火圖也是進主要島嶼；圖載不到字還在，不會擋到預約")
def _(b):
    r = Run(b, "?go=book"); r.p.locator('[data-store="flagship"]').wait_for()
    r.p.evaluate("setStep(0)"); f = r.p.locator("#hmNy .ny-fw"); f.wait_for(); r.shot("首頁放煙火")
    must(r.p.locator("#hmFw").count() == 0, "多出一格放煙火")
    k, t, n = f.bounding_box(), r.p.locator("#hmNyT").bounding_box(), r.p.locator("#hmNy").bounding_box()
    must(k["x"] >= n["x"] and k["x"] + k["width"] <= n["x"] + n["width"], "煙火圖超出格子")
    rg = r.p.evaluate("(()=>{const q=document.createRange();q.selectNodeContents(document.getElementById('hmNyT'));return q.getBoundingClientRect().right})()"); must(rg <= k["x"] + 8, "煙火圖蓋到活動名稱")
    r.p.evaluate("document.querySelector('.ny-fw i').style.backgroundImage='url(nope.webp)'"); must("進島放煙火" in f.inner_text() and f.is_visible(), "圖壞掉就看不到字")
    r.p.locator("#hmBook").click(); r.p.locator('[data-store="flagship"]').wait_for(); must(not r.errors, r.errors)
    r.p.evaluate("setStep(0)"); f = r.p.locator("#hmNy .ny-fw").bounding_box(); r.p.mouse.click(f["x"] + 40, f["y"] + 40); r.p.wait_for_url("**/cny-28.html*", wait_until="commit")

def main():
    bad = 0
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for title, warn, f in CHECKS:
            try: f(b); print("✅", title)
            except Exception as e:
                why = str(e).split("\n")[0]
                print("⚠️ " if warn else "❌", title, "→", why); bad += not warn
            finally:
                for c in b.contexts: c.close()
        b.close()
    print(f"\n{'全部通過' if not bad else f'{bad} 項沒過，不要上線'}　截圖：{SHOTS}")
    return 1 if bad else 0
if __name__ == "__main__": sys.exit(main())
