"""Download reel videos (Instagram CDN links expire), compress them, and upload to the 'media' release.
Writes site/videos.json = list of shortcodes that have a playable mp4."""
import json, os, subprocess, urllib.request, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, "site", "posts.json"); V = os.path.join(ROOT, "site", "videos.json")
posts = json.load(open(P, encoding="utf-8"))
have = set(json.load(open(V))) if os.path.exists(V) else set()
UA = {"User-Agent": "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36"}
def sh(*a): return subprocess.run(a, capture_output=True, text=True)
r = sh("gh", "release", "view", "media", "--json", "assets", "-q", ".assets[].name")
if r.returncode != 0:
    sh("gh", "release", "create", "media", "--prerelease", "--title", "media (app videos)", "--notes", "Reel videos used by the Salfa app. Do not delete.")
    assets = set()
else:
    assets = {n[:-4] for n in r.stdout.split() if n.endswith(".mp4")}
have |= assets
changed = False; up = 0
tmp = tempfile.mkdtemp()
for p in posts:
    sc, mu = p.get("sc"), p.get("mu")
    if not sc or sc in have or not mu: continue
    src, out = os.path.join(tmp, "in.mp4"), os.path.join(tmp, f"{sc}.mp4")
    try:
        with urllib.request.urlopen(urllib.request.Request(mu, headers=UA), timeout=60) as resp, open(src, "wb") as f:
            f.write(resp.read())
    except Exception as e:
        print("dl fail", sc, str(e)[:80]); continue
    c = sh("ffmpeg", "-y", "-loglevel", "error", "-i", src, "-vf", "scale='min(720,iw)':-2", "-c:v", "libx264", "-preset", "veryfast",
           "-crf", "27", "-maxrate", "1600k", "-bufsize", "3200k", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", out)
    if c.returncode != 0: print("ffmpeg fail", sc, c.stderr[:200]); continue
    u = sh("gh", "release", "upload", "media", out, "--clobber")
    if u.returncode != 0: print("upload fail", sc, u.stderr[:200]); continue
    have.add(sc); changed = True; up += 1
    print("ok", sc, os.path.getsize(out) // 1024, "KB")
keep = {p.get("sc") for p in posts}
lst = sorted(s for s in have if s in keep)
if changed or not os.path.exists(V) or set(json.load(open(V))) != set(lst):
    json.dump(lst, open(V, "w"))
print("uploaded", up, "total", len(lst))
