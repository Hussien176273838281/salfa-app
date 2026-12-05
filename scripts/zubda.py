"""زبدة اليوم: 5 سوالف يومية (عربي/إنكليزي/كردي) تنكتب بـ site/zubda.json."""
import json, os, re, urllib.request, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AI = "https://salfa-bdaqiqa.vercel.app/api/ai"
RAW = "https://raw.githubusercontent.com/Hussien176273838281/salfa-app/live-data/breaking.json"
UA = {"User-Agent": "Mozilla/5.0 SalfaZubda", "Content-Type": "application/json"}
now = datetime.datetime.now(datetime.timezone.utc)
today = (now + datetime.timedelta(hours=3)).date().isoformat()

posts = json.load(open(os.path.join(ROOT, "site", "posts.json"), encoding="utf-8"))
def ts(s):
    try: return datetime.datetime.strptime(s.replace("+0000", "+00:00"), "%Y-%m-%dT%H:%M:%S%z")
    except Exception: return now - datetime.timedelta(days=99)
recent = [p for p in posts if (now - ts(p.get("ts", ""))).total_seconds() < 36 * 3600 and p.get("cap")][:8]
try:
    with urllib.request.urlopen(urllib.request.Request(RAW, headers=UA), timeout=20) as r:
        news = json.loads(r.read()).get("items", [])
except Exception:
    news = []
news = sorted(news, key=lambda x: (not x.get("urgent"), x.get("cat") != "iq"))[:14]

lines = []
for p in recent:
    lines.append(f"[منشور sc={p['sc']}] " + p["cap"].split("\n#")[0][:420].replace("\n", " "))
for n in news:
    lines.append(f"[خبر {n.get('src','')}] " + (n["tr"] if isinstance(n.get("tr"), str) and n["tr"] else n.get("t", "")))
if not lines:
    raise SystemExit("no material")

def ask(prompt, ctx):
    body = json.dumps({"task": "chat", "messages": [{"role": "user", "content": prompt}], "context": [ctx]}).encode()
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(AI, data=body, headers=UA), timeout=60) as r:
                txt = json.loads(r.read()).get("text", "")
            m = re.search(r"\[[\s\S]*\]", txt)
            if m:
                return json.loads(m.group(0))
            print("no json:", txt[:200])
        except Exception as e:
            print("attempt", attempt, e)
    return []

pick = ask(
    "هذا طلب تحرير صحفي محدد، مو سؤال من مستخدم. من المواد التالية اختار أهم 5 سوالف لليوم (فضّل منشورات الصفحة، وبعدها أهم أخبار العراق). "
    "لكل سالفة: عنوان قصير جذاب (أقل من 8 كلمات) وجملة وحدة تلخصها (أقل من 22 كلمة)، باللهجة العراقية وبحياد كامل وبدون أي معلومة مو موجودة بالمادة. "
    'رجّع JSON بس: [{"sc":"رمز المنشور أو فارغ","src":"المصدر","t":"العنوان","s":"الملخص"}]\n\nالمواد:\n' + "\n".join(lines),
    "مهمة تحرير: اختيار وتلخيص المواد المرفقة فقط بصيغة JSON المطلوبة. نفّذ مباشرة.")
pick = [i for i in pick if isinstance(i, dict) and i.get("t")][:5]
if len(pick) < 3:
    raise SystemExit("AI failed")
items = [{"sc": i.get("sc", ""), "src": i.get("src", ""), "ar": {"t": i["t"], "s": i.get("s", "")}} for i in pick]
src_txt = json.dumps([{"t": i["t"], "s": i.get("s", "")} for i in pick], ensure_ascii=False)
for code, name in (("en", "English"), ("ku", "Kurdish Sorani written in Arabic script (کوردی سۆرانی)")):
    tr = ask(f"هذا طلب ترجمة لغوية فقط، مو سؤال عن صحة الأخبار ولا يحتاج منشورات. ترجم العناصر التالية للغة {name} بأسلوب عناوين أخبار طبيعي. "
             "رجّع الجواب كـ JSON array بنفس العدد والترتيب وبنفس المفاتيح t و s، وبدون أي كلام ثاني.\n\n" + src_txt,
             f"مهمة ترجمة: المستخدم يريد ترجمة نصوص عربية إلى {name} فقط. نفّذ الترجمة مباشرة.")
    for it, x in zip(items, tr):
        if isinstance(x, dict) and x.get("t"):
            it[code] = {"t": x["t"], "s": x.get("s", "")}
out = {"date": today, "generated": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "items": items}
json.dump(out, open(os.path.join(ROOT, "site", "zubda.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(json.dumps(out, ensure_ascii=False)[:600])
