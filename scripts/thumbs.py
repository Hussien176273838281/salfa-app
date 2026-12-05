"""Download post thumbnails (Instagram CDN links expire) into site/thumbs/<shortcode>.jpg."""
import json, os, io, urllib.request
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
posts = json.load(open(os.path.join(ROOT, "site", "posts.json"), encoding="utf-8"))
out = os.path.join(ROOT, "site", "thumbs"); os.makedirs(out, exist_ok=True)
UA = {"User-Agent": "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36"}
def fetch(u):
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=20) as r:
            if "image" not in r.headers.get("Content-Type", ""): return None
            return r.read()
    except Exception as e:
        print("  x", str(e)[:80]); return None
done = 0
for p in posts:
    sc = p.get("sc"); f = os.path.join(out, f"{sc}.jpg")
    if not sc or os.path.exists(f): continue
    data = fetch(p["th"]) if p.get("th") else None
    if not data: data = fetch(f"https://www.instagram.com/p/{sc}/media/?size=m")
    if not data: continue
    im = Image.open(io.BytesIO(data)).convert("RGB"); im.thumbnail((540, 960))
    im.save(f, "JPEG", quality=82, optimize=True, progressive=True); done += 1
    print("ok", sc)
keep = {p.get("sc") for p in posts}
for n in os.listdir(out):
    if n.endswith(".jpg") and n[:-4] not in keep: os.remove(os.path.join(out, n))
print("new thumbs:", done)
