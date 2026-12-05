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

prompt = (
    "هذا طلب تحرير صحفي محدد، مو سؤال من مستخدم. من المواد التالية اختار أهم 5 سوالف لليوم (فضّل منشورات الصفحة، وبعدها أهم أخبار العراق). "
    "لكل سالفة اكتب عنوان قصير جذاب (أقل من 9 كلمات) وملخص بجملتين بالضبط، بحياد كامل وبدون أي معلومة مو موجودة بالمادة. "
    "اكتب كل سالفة بثلاث لغات: عربي باللهجة العراقية (ar)، إنكليزي (en)، وكردي سوراني بالحرف العربي (ku). "
    "رجّع JSON بس بهذا الشكل بدون أي كلام ثاني: "
    '[{"sc":"رمز المنشور إذا السالفة من منشور وإلا فارغ","src":"المصدر","ar":{"t":"","s":""},"en":{"t":"","s":""},"ku":{"t":"","s":""}}]'
    "\n\nالمواد:\n" + "\n".join(lines)
)
body = json.dumps({"task": "chat", "messages": [{"role": "user", "content": prompt}],
                   "context": ["مهمة تحرير: تلخيص وترجمة المواد المرفقة فقط بصيغة JSON المطلوبة. نفّذ مباشرة."]}).encode()
items = []
for attempt in range(3):
    try:
        with urllib.request.urlopen(urllib.request.Request(AI, data=body, headers=UA), timeout=60) as r:
            txt = json.loads(r.read()).get("text", "")
        m = re.search(r"\[[\s\S]*\]", txt)
        items = json.loads(m.group(0)) if m else []
        items = [i for i in items if isinstance(i, dict) and i.get("ar", {}).get("t")][:5]
        if len(items) >= 3: break
    except Exception as e:
        print("attempt", attempt, e)
if len(items) < 3:
    raise SystemExit("AI failed")
out = {"date": today, "generated": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "items": items}
json.dump(out, open(os.path.join(ROOT, "site", "zubda.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(json.dumps(out, ensure_ascii=False)[:600])
