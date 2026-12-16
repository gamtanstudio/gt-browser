# 일용할 성구(한국어·중국어)를 wol.jw.org에서 미리 받아 아이패드 웹(JW 봉사)에 넣는다
import json, sys, datetime, urllib.request
from bs4 import BeautifulSoup

OUT = sys.argv[1]
OLD = sys.argv[2] if len(sys.argv) > 2 else ""
URL = {"ko": "https://wol.jw.org/ko/wol/h/r8/lp-ko/{y}/{m}/{d}",
       "zh": "https://wol.jw.org/cmn-Hans/wol/h/r23/lp-chs/{y}/{m}/{d}"}
UA = {"User-Agent": "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36",
      "Accept-Language": "ko,zh;q=0.8"}

data = {}
if OLD:
    try:
        with urllib.request.urlopen(urllib.request.Request(OLD, headers=UA), timeout=20) as r:
            data = json.loads(r.read().decode("utf-8"))
    except Exception as e:
        print("old verses not loaded:", e)

def clean(t):
    return " ".join(t.split())

def verse(html, day):
    soup = BeautifulSoup(html, "html.parser")
    box = soup.select_one('[data-date^="%s"]' % day) or soup
    th = box.select_one(".themeScrp")
    if not th:
        return None
    t = clean(th.get_text(" "))
    v = {"s": t, "r": "", "b": ""}
    k = t.rfind("—")
    if k > 0:
        v["s"] = t[:k].rstrip("— ").strip()
        v["r"] = t[k + 1:].strip().rstrip(".。 ").strip()
    n = th.find_next_sibling()
    while n is not None and not clean(n.get_text(" ")):
        n = n.find_next_sibling()
    if n is not None:
        v["b"] = clean(n.get_text(" "))
    return v

kst = datetime.datetime.utcnow() + datetime.timedelta(hours=9)
got = 0
for i in range(-1, 8):
    d = (kst + datetime.timedelta(days=i)).date()
    day = d.isoformat()
    one = dict(data.get(day) or {})
    for l, u in URL.items():
        if one.get(l):
            continue
        try:
            req = urllib.request.Request(u.format(y=d.year, m=d.month, d=d.day), headers=UA)
            with urllib.request.urlopen(req, timeout=25) as r:
                v = verse(r.read().decode("utf-8", "replace"), day)
            if v:
                one[l] = v
                got += 1
        except Exception as e:
            print(day, l, "failed:", e)
    if one:
        data[day] = one

# 오래된 날짜는 정리 (40일 전까지만)
cut = (kst - datetime.timedelta(days=40)).date().isoformat()
data = {k: v for k, v in sorted(data.items()) if k >= cut}
with open(OUT, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False)
print("new:", got, "days:", len(data), "today:", json.dumps(data.get(kst.date().isoformat()), ensure_ascii=False)[:300])
