(() => {
"use strict";
const REPO = "Hussien176273838281/salfa-app";
const RAW = `https://raw.githubusercontent.com/${REPO}`;
const U = {
 posts: `${RAW}/main/site/posts.json`,
 zubda: `${RAW}/main/site/zubda.json`,
 news: `${RAW}/live-data/breaking.json`,
 thumb: sc => `${RAW}/main/site/thumbs/${sc}.jpg`,
 vids: `${RAW}/main/site/videos.json`,
 vid: sc => `https://github.com/${REPO}/releases/download/media/${sc}.mp4`,
 ai: "https://salfa-bdaqiqa.vercel.app/api/ai",
 dl: "https://salfa-bdaqiqa.vercel.app/app",
 live: "https://salfa-bdaqiqa.vercel.app/live?v=story"
};
const N = window.SalfaNative || null;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const LS = {
 get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
 set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const nat = (f, ...a) => { try { return N && typeof N[f] === "function" ? N[f](...a) : undefined; } catch (e) { return undefined; } };

/* ================= settings ================= */
const S = Object.assign({
 lang: "ar", theme: "dark", fs: "m", onboarded: false,
 n_salfa: true, n_sidk: true, n_zubda: true, n_urgent: false,
 f_salfa: true, f_sidk: true
}, LS.get("settings", {}));
try { Object.assign(S, JSON.parse(nat("getPrefs") || "{}")); } catch (e) {}
const saveS = () => { LS.set("settings", S); nat("setPrefs", JSON.stringify(S)); };
let T = I18N[S.lang] || I18N.ar;
const t = (k, ...a) => { const v = T[k] ?? I18N.ar[k]; return typeof v === "function" ? v(...a) : (v ?? k); };

function applyLang() {
 T = I18N[S.lang] || I18N.ar;
 document.documentElement.lang = S.lang === "ku" ? "ckb" : S.lang;
 document.documentElement.dir = T.dir;
 $$("[data-i]").forEach(e => { e.textContent = t(e.dataset.i); });
 $("#q").placeholder = t("search");
 $$("#sLang button").forEach(b => b.classList.toggle("on", b.dataset.v === S.lang));
 $$(".langs button").forEach(b => b.classList.toggle("on", b.dataset.lang === S.lang));
 movePill(false);
}
const mq = window.matchMedia("(prefers-color-scheme: light)");
function applyTheme() {
 const th = S.theme === "system" ? (mq.matches ? "light" : "dark") : S.theme;
 document.documentElement.dataset.theme = th;
 document.documentElement.dataset.fs = S.fs;
 nat("setTheme", th === "light");
 $$("#sTheme button").forEach(b => b.classList.toggle("on", b.dataset.v === S.theme));
 $$("#sFs button").forEach(b => b.classList.toggle("on", b.dataset.v === S.fs));
}
mq.addEventListener?.("change", () => S.theme === "system" && applyTheme());

/* ================= icons ================= */
const svg = (p, o = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" ${o}>${p}</svg>`;
const IC = {
 heart: svg('<path d="M12 20s-7-4.4-9.2-8.6C1.2 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.6.8-1.4 2.3-2.6 4.4-2.6 3.6 0 5.4 3.7 3.8 6.9C19 15.6 12 20 12 20z"/>'),
 cmt: svg('<path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.1A8.5 8.5 0 1 1 21 12z"/>'),
 clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
 play: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M7 4.5v15l13-7.5z"/></svg>',
 x: svg('<path d="M6 6l12 12M18 6L6 18"/>', 'stroke-width="2.5"'),
 down: svg('<path d="M6 9l6 6 6-6"/>', 'stroke-width="2.5"'),
 share: svg('<path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>'),
 save: svg('<path d="M6 3h12v18l-6-4-6 4z"/>'),
 saved: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
 ig: svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>'),
 ask: svg('<path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.1A8.5 8.5 0 1 1 21 12z"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5M12 16h.01"/>'),
 search: svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
 tr: svg('<path d="M4 5h8M8 3v2M5.5 5c.8 3 3 5.5 6 7M10.5 5c-.8 3-3 5.5-6 7"/><path d="M13 21l4-9 4 9M14.5 18h5"/>'),
 star: svg('<path d="M12 3l2.4 5.6L20 9.2l-4.3 3.8 1.3 5.8L12 15.8 7 18.8l1.3-5.8L4 9.2l5.6-.6z"/>'),
 wifi: svg('<path d="M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 20h.01"/>'),
 q: svg('<path d="M9 9a3 3 0 1 1 4 2.8c-.6.3-1 .9-1 1.6V14M12 18h.01"/>'),
 arrow: svg('<path d="M15 6l-6 6 6 6"/>', 'class="chev"'),
 info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
 vol: svg('<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
 mute: svg('<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/>')
};
$$('[data-a="back"]').forEach(b => b.innerHTML = IC.x);

/* ================= helpers ================= */
const fmtN = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace(".0", "") + "M" : n >= 1e3 ? (n / 1e3).toFixed(1).replace(".0", "") + "K" : String(n || 0);
function ago(ts) {
 const m = Math.max(0, Math.round((Date.now() - new Date(ts)) / 6e4));
 if (m < 1) return t("now"); if (m < 60) return t("min", m);
 const h = Math.round(m / 60); if (h < 24) return t("hr", h);
 const d = Math.round(h / 24); if (d === 1) return t("yday"); if (d < 30) return t("day", d);
 try { return new Date(ts).toLocaleDateString(t("locale"), { day: "numeric", month: "long" }); } catch (e) { return new Date(ts).toLocaleDateString(); }
}
const hm = ts => new Date(ts).toLocaleTimeString("en-GB", { timeZone: "Asia/Baghdad", hour: "2-digit", minute: "2-digit" });
const TAGRX = /#[\p{L}\p{N}_]+/gu;
function parse(p) {
 const cap = (p.cap || "").replace(/\r/g, "");
 const lines = cap.split("\n").map(s => s.trim());
 const tags = [...new Set(cap.match(TAGRX) || [])];
 const fi = lines.findIndex(l => l.replace(TAGRX, "").replace(/[\p{Extended_Pictographic}\s️‍]/gu, "").length > 1);
 let src = [], q = ""; const body = [];
 lines.forEach((l, i) => {
  if (i <= fi) return;
  if (/^المصادر?\s*[:：]/.test(l)) { src = l.replace(/^المصادر?\s*[:：]\s*/, "").split(/[|،,]/).map(s => s.trim()).filter(Boolean); return; }
  if (/^#/.test(l)) return;
  if (/👇\s*$/.test(l) && !q) { q = l.replace(/👇/g, "").trim(); return; }
  body.push(l.replace(TAGRX, "").trim());
 });
 const title = fi >= 0 ? lines[fi].replace(TAGRX, "").trim() : (p.a === "sidk" ? "سالفة جديدة من صدك لو جذب" : "ريل جديد من السالفة بدقيقة");
 const text = body.join("\n").replace(/\n{3,}/g, "\n\n").trim();
 return { title, text, tags, src, q, ex: text.replace(/\n+/g, " ") };
}
const P = p => p._p || (p._p = parse(p));
const acc = p => p.a === "sidk" ? "sidk" : "salfa";
const isVid = p => p.t === "VIDEO" || p.t === "REELS";
const isNew = p => Date.now() - new Date(p.ts) < 864e5;
const igUrl = p => `https://www.instagram.com/${isVid(p) ? "reel" : "p"}/${p.sc}/`;
function cover(p, size) {
 const a = acc(p), alt = p.th || "";
 return `<div class="tc ${a}" style="font-size:${size}px"><b>${esc(P(p).title)}</b></div><img class="cv" loading="lazy" decoding="async" alt="" src="${esc(U.thumb(p.sc))}" data-alt="${esc(alt)}" onload="this.classList.add('ld')" onerror="if(this.dataset.alt){this.src=this.dataset.alt;this.dataset.alt=''}else this.remove()">`;
}
function toast(m) { const e = $("#toast"); e.textContent = m; e.classList.add("on"); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove("on"), 2000); }
function open(url) { if (nat("open", url) === undefined && !N) window.open(url, "_blank"); }
const vib = () => { if (nat("haptic") === undefined && navigator.vibrate) navigator.vibrate(6); };
function shareText(txt, url) {
 const full = txt + (url ? "\n\n" + url : "");
 if (N && N.share) return nat("share", full);
 if (navigator.share) return navigator.share({ text: full }).catch(() => {});
 navigator.clipboard?.writeText(full); toast(t("copied"));
}
/* native http (no CORS) with fetch fallback */
const pend = {}; let hid = 0;
function http(url, body) {
 if (N && N.http) return new Promise((res, rej) => { const id = ++hid; pend[id] = { res, rej }; nat("http", String(id), url, body || ""); setTimeout(() => { if (pend[id]) { delete pend[id]; rej("timeout"); } }, 60000); });
 return fetch(url, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body } : {}).then(r => r.text());
}
async function getJSON(u) { const r = await fetch(u + (u.includes("?") ? "&" : "?") + "t=" + Date.now(), { cache: "no-store" }); if (!r.ok) throw r.status; return r.json(); }

/* ================= state ================= */
let POSTS = LS.get("posts", []), NEWS = LS.get("news", null), ZUB = LS.get("zubda", null), VIDS = new Set(LS.get("vids", []));
let filter = "all", bcat = "all", cur = "home";
let saved = new Set(LS.get("saved", []));
const followed = () => ["salfa", "sidk"].filter(k => S["f_" + k]);

async function loadPosts() {
 const d = await getJSON(U.posts);
 const seen = new Set();
 POSTS = d.filter(p => p && p.sc && !seen.has(p.sc) && seen.add(p.sc)).sort((a, b) => new Date(b.ts) - new Date(a.ts));
 LS.set("posts", POSTS); LS.set("updAt", Date.now());
 if (POSTS[0]) nat("markSeen", POSTS[0].ts);
}
async function loadNews() { try { NEWS = await getJSON(U.news); LS.set("news", NEWS); } catch (e) {} }
async function loadVids() { try { const v = await getJSON(U.vids); VIDS = new Set(v); LS.set("vids", v); } catch (e) {} }
async function loadZubda() { try { ZUB = await getJSON(U.zubda); LS.set("zubda", ZUB); } catch (e) {} }

/* ================= home ================= */
function list() {
 if (filter === "saved") return POSTS.filter(p => saved.has(p.sc));
 if (filter === "all") { const f = followed(); return POSTS.filter(p => f.includes(acc(p))); }
 return POSTS.filter(p => acc(p) === filter);
}
const badge = p => `<span class="badge ${acc(p)}">${t(acc(p))}</span>`;
const meta = p => `<div class="meta"><span>${IC.clock}${ago(p.ts)}</span>${p.l ? `<span>${IC.heart}${fmtN(p.l)}</span>` : ""}${p.c ? `<span>${IC.cmt}${fmtN(p.c)}</span>` : ""}</div>`;
const card = p => `<button class="card press" data-sc="${esc(p.sc)}"><div class="th">${cover(p, 12)}${isVid(p) ? `<span class="vi">${IC.play}</span>` : ""}</div><div class="tx">${badge(p)}<h3>${esc(P(p).title)}</h3><div class="ex">${esc(P(p).ex)}</div>${meta(p)}</div></button>`;
const bigCard = p => `<button class="card big press" data-reel="${esc(p.sc)}"><div class="th">${cover(p, 22)}${isVid(p) ? `<span class="play">${IC.play}</span>` : ""}</div><div class="tx">${badge(p)}<h3>${esc(P(p).title)}</h3>${meta(p)}</div></button>`;
const empty = (icon, b, s) => `<div class="empty"><div class="ei">${icon}</div><b>${b}</b>${s}</div>`;
let shown = 0; const PAGE = 20;
function renderRail() {
 const L = (f) => f === "saved" ? POSTS.filter(p => saved.has(p.sc)) : f === "all" ? POSTS : POSTS.filter(p => acc(p) === f);
 const items = [
  { f: "all", lbl: t("all"), in: `<span class="mini"><b>سالفة</b><i></i></span>` },
  { f: "salfa", lbl: t("salfa"), in: `<span class="ava o">بدقيقة</span>` },
  { f: "sidk", lbl: t("sidk"), in: `<span class="ava p">صدك<br>لو جذب</span>` },
  { f: "saved", lbl: t("saved"), in: `<span class="ava s">${IC.saved}</span>` }
 ];
 $("#rail").innerHTML = items.map(x => { const n = L(x.f); const nw = n.some(isNew); return `<button class="rl${x.f === filter ? " on" : ""}${nw ? " nw" : ""}" data-f="${x.f}"><span class="ring"><span class="in">${x.in}</span></span><small>${x.lbl}</small></button>`; }).join("");
}
function renderBrk() {
 const it = ((NEWS && NEWS.items) || []).slice().sort((a, b) => (b.urgent - a.urgent) || ((b.cat === "iq") - (a.cat === "iq"))).slice(0, 8);
 $("#brkWrap").classList.toggle("hide", !it.length || filter === "saved");
 $("#brk").innerHTML = it.map(x => `<button class="bc press${x.urgent ? " u" : ""}" data-link="${esc(x.link)}"><div class="bt"><b>${esc(x.src)}</b><span>${hm(x.ts)}</span></div><h4>${esc(x.t)}</h4><small>${ago(x.ts)}</small></button>`).join("");
}
let heroTimer, heroIdx = 0;
function renderHome() {
 const L = list(), feed = $("#feed");
 clearInterval(heroTimer); renderRail(); renderBrk();
 if (!L.length) {
  $("#hero").innerHTML = ""; $("#reelsWrap").classList.add("hide"); $("#cnt").textContent = "";
  feed.innerHTML = filter === "saved" ? empty(IC.save, t("emptySaved"), t("emptySavedS"))
   : filter === "sidk" || (filter === "all" && followed().join() === "sidk") ? empty(IC.q, t("emptySidk"), t("emptySidkS")) + `<div style="display:flex;justify-content:center;margin-top:-30px"><button class="btn pu" style="flex:none;padding:0 26px" data-open="https://www.instagram.com/salfa.sidk">${IC.ig}${t("followIg")}</button></div>`
   : POSTS.length ? "" : empty(IC.wifi, t("offline"), t("offlineS"));
  return;
 }
 const H = L.slice(0, Math.min(5, L.length));
 $("#hero").innerHTML = `<div class="car" id="car">${H.map((h, i) => `<button class="hero" data-reel="${esc(h.sc)}" style="--i:${i}">${cover(h, 26)}${isVid(h) ? `<span class="play">${IC.play}</span>` : ""}<div class="in">${badge(h)}${isNew(h) ? `<span class="new"><i></i>${t("isNew")}</span>` : ""}<h1>${esc(P(h).title)}</h1>${meta(h)}</div></button>`).join("")}</div>${H.length > 1 ? `<div class="dots" id="dots">${H.map((_, i) => `<i class="${i ? "" : "on"}"><b></b></i>`).join("")}</div>` : ""}`;
 heroIdx = 0; setupCarousel(H.length);
 const R = L.filter(isVid).slice(0, 12);
 $("#reelsWrap").classList.toggle("hide", R.length < 3);
 $("#reels").innerHTML = R.map(p => `<button class="reel press" data-reel="${esc(p.sc)}">${cover(p, 12)}<span class="tag" style="background:var(--${acc(p) === "sidk" ? "p" : "o"})"></span>${VIDS.has(p.sc) ? `<span class="rp">${IC.play}</span>` : ""}<p>${esc(P(p).title)}</p></button>`).join("");
 $("#cnt").textContent = "";
 FEED0 = H.length;
 shown = Math.min(L.length - FEED0, PAGE);
 feed.innerHTML = L.slice(FEED0, FEED0 + shown).map((p, i) => i % 5 === 2 ? bigCard(p) : card(p)).join("");
 reveal(feed);
 const u = LS.get("updAt", 0); $("#upd").textContent = u ? t("updated", ago(u)) : "";
}
let FEED0 = 1;
function setupCarousel(n) {
 const car = $("#car"); if (!car || n < 2) return;
 const dots = $$("#dots i");
 const setDot = i => { heroIdx = i; dots.forEach((d, k) => { d.classList.toggle("on", k === i); d.classList.remove("run"); }); void dots[i].offsetWidth; dots[i].classList.add("run"); };
 setDot(0);
 let t0;
 const step = () => car.children[0].offsetWidth + 12;
 car.addEventListener("scroll", () => { clearTimeout(t0); t0 = setTimeout(() => { const i = Math.round(Math.abs(car.scrollLeft) / step()); if (i !== heroIdx) setDot(Math.min(n - 1, i)); }, 70); }, { passive: true });
 const next = () => { if (cur !== "home" || stack.length || document.hidden || scrollY > 300) return; const i = (heroIdx + 1) % n; car.scrollTo({ left: (T.dir === "rtl" ? -1 : 1) * i * step(), behavior: "smooth" }); setDot(i); };
 heroTimer = setInterval(next, 5500);
 car.addEventListener("touchstart", () => { clearInterval(heroTimer); heroTimer = setInterval(next, 8000); }, { passive: true });
}
let revIO;
function reveal(root) {
 revIO = revIO || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); revIO.unobserve(e.target); } }), { rootMargin: "0px 0px -40px 0px" });
 root.querySelectorAll(".card:not(.in),.zc:not(.in),.bi:not(.in)").forEach((c, i) => { c.classList.add("rvl"); c.style.setProperty("--d", (i % 6) * 45 + "ms"); revIO.observe(c); });
}
function more() { const L = list(); if (FEED0 + shown >= L.length) return; const st = shown, n = L.slice(FEED0 + shown, FEED0 + shown + PAGE); shown += n.length; $("#feed").insertAdjacentHTML("beforeend", n.map((p, i) => (st + i) % 5 === 2 ? bigCard(p) : card(p)).join("")); reveal($("#feed")); }
function skeleton() {
 $("#hero").innerHTML = `<div class="hero sk"></div>`;
 $("#feed").innerHTML = Array(4).fill(`<div class="card"><div class="th sk"></div><div class="tx" style="width:100%"><div class="sk" style="height:20px;border-radius:7px;width:38%"></div><div class="sk" style="height:17px;border-radius:7px;margin-top:12px;width:100%"></div><div class="sk" style="height:17px;border-radius:7px;margin-top:8px;width:72%"></div></div></div>`).join("");
}

/* ================= zubda ================= */
const todayBag = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10);
function renderZubda() {
 const z = ZUB && ZUB.items && ZUB.items.length ? ZUB : null;
 const fresh = z && z.date === todayBag();
 let html = "";
 if (z) {
  try { $("#zdate").textContent = new Date(z.date + "T12:00:00").toLocaleDateString(t("locale"), { weekday: "long", day: "numeric", month: "long" }) + " · " + t("zubdaS"); } catch (e) { $("#zdate").textContent = t("zubdaS"); }
  if (!fresh) html += `<div class="zhero"><span class="zi">${IC.star}</span><div><b>${t("zubdaWait")}</b></div></div>`;
  html += `<div class="zi-list">` + z.items.map((it, i) => {
   const L = it[S.lang] && it[S.lang].t ? it[S.lang] : it.ar;
   const dir = S.lang === "en" && it.en && it.en.t ? "ltr" : "rtl";
   return `<button class="zc press" ${it.sc ? `data-sc="${esc(it.sc)}"` : ""} style="direction:${dir};text-align:${dir === "rtl" ? "right" : "left"}"><span class="n">${i + 1}</span><div><h3>${esc(L.t)}</h3><p>${esc(L.s)}</p><div class="s">${esc(it.src || "")}${it.sc ? `<span class="go">${IC.arrow}</span>` : ""}</div></div></button>`;
  }).join("") + `</div>`;
 } else {
  $("#zdate").textContent = t("zubdaS");
  const L = POSTS.slice(0, 5);
  html = `<div class="zhero"><span class="zi">${IC.star}</span><div><b>${t("zubdaWait")}</b><small>${t("zubdaFallback")}</small></div></div><div class="zi-list">` +
   L.map((p, i) => `<button class="zc press" data-sc="${esc(p.sc)}" style="direction:rtl;text-align:right"><span class="n">${i + 1}</span><div><h3>${esc(P(p).title)}</h3><p>${esc(P(p).ex.slice(0, 160))}</p><div class="s">${t(acc(p))}</div></div></button>`).join("") + `</div>`;
 }
 $("#zlist").innerHTML = html; reveal($("#zlist"));
 $("#zDot").classList.toggle("hide", !(fresh && LS.get("zSeen", "") !== z.date) || cur === "zubda");
}

/* ================= news ================= */
let tickAnim;
function renderTicker() {
 if (cur === "home") renderBrk();
 const it = (NEWS && NEWS.items || []).slice(0, 15);
 $("#tick").classList.toggle("hide", !it.length);
 if (!it.length) return;
 const h = it.map(x => `<span class="it">${esc(x.t)}</span>`).join("");
 const mv = $("#mv"); mv.innerHTML = h + h;
 requestAnimationFrame(() => { const w = mv.scrollWidth / 2; if (tickAnim) tickAnim.cancel(); tickAnim = mv.animate([{ transform: "translateX(0)" }, { transform: `translateX(${w}px)` }], { duration: w * 28, iterations: Infinity }); });
 $("#nDot").classList.toggle("hide", !it[0] || it[0].id === LS.get("newsSeen", "") || cur === "news");
}
function renderNews() {
 const C = t("cats"), items = (NEWS && NEWS.items) || [];
 $("#bchips").innerHTML = Object.entries(C).map(([k, v]) => `<button class="chip${k === bcat ? " on" : ""}" data-c="${k}">${v}</button>`).join("");
 const L = items.filter(x => bcat === "all" || x.cat === bcat).slice(0, 80);
 $("#blist").innerHTML = L.length ? L.map(x => `<button class="bi press${x.urgent ? " u" : ""}" data-link="${esc(x.link)}"><div class="tm">${hm(x.ts)}<small>${ago(x.ts)}</small></div><div><h4>${esc(x.t)}</h4><div class="s"><b>${esc(x.src)}</b>${x.also && x.also.length ? " + " + esc(x.also.slice(0, 2).join("، ")) : ""} · ${C[x.cat] || C.world}${x.tr === true ? `<span class="tr">${t("translated")}</span>` : ""}</div></div></button>`).join("")
  : empty(IC.wifi, navigator.onLine ? t("collecting") : t("offline"), "");
 $("#bupd").textContent = NEWS && NEWS.updated ? t("newsUpd", ago(NEWS.updated)) : "";
 reveal($("#blist"));
}

/* ================= post sheet ================= */
let curPost = null;
function openPost(sc, push = true) {
 const p = POSTS.find(x => x.sc === sc); if (!p) return;
 curPost = p; const D = P(p), url = igUrl(p), sv = saved.has(p.sc);
 $("#pn").innerHTML = `<div class="dv">${cover(p, 28)}<button class="play" data-reel="${esc(p.sc)}">${IC.play}</button></div>
 <button class="xb" data-a="back">${IC.down}</button>
 <div class="db">${badge(p)}<h1 class="rtl" id="dT">${esc(D.title)}</h1>${meta(p)}
 ${S.lang !== "ar" && D.text ? `<button class="trb" data-a="translate">${IC.tr}<span>${t("translate")}</span></button>` : ""}
 <div class="body rtl" id="dB">${esc(D.text)}</div>
 ${D.q ? `<button class="q" data-open="${url}">${IC.ask}<span>${esc(D.q)}<small>${t("answer")}</small></span></button>` : ""}
 ${D.src.length ? `<div class="srcs"><h6>${t("sources")}</h6><div>${D.src.map(s => `<span>${esc(s)}</span>`).join("")}</div></div>` : ""}
 ${D.tags.length ? `<div class="tags">${D.tags.slice(0, 8).map(x => `<span>${esc(x)}</span>`).join("")}</div>` : ""}
 <div class="dact"><button class="btn pr" data-reel="${esc(p.sc)}">${IC.play.replace('fill="#fff"', 'fill="currentColor"')}${isVid(p) ? t("watchReel") : t("seePost")}</button><button class="btn icb" data-a="save" aria-label="${t("save")}">${sv ? IC.saved : IC.save}</button><button class="btn icb" data-a="shareImg" aria-label="${t("share")}">${IC.share}</button></div>
 </div>`;
 $("#pn").scrollTop = 0; showOv("#sheet", push);
}
async function translatePost(btn) {
 const p = curPost; if (!p) return;
 const key = `tr_${S.lang}_${p.sc}`, D = P(p);
 if (btn.dataset.on) { $("#dT").textContent = D.title; $("#dB").textContent = D.text; $("#dT").className = $("#dB").className = "rtl"; $("#dB").classList.add("body"); $("#dT").style.cssText = $("#dB").style.cssText = ""; btn.dataset.on = ""; btn.lastChild.textContent = t("translate"); return; }
 let tr = LS.get(key, null);
 if (!tr) {
  btn.lastChild.textContent = t("translating"); btn.disabled = true;
  const lang = S.lang === "en" ? "English" : "Kurdish Sorani (Arabic script)";
  const prompt = `هذا طلب ترجمة لغوية فقط، مو سؤال عن صحة الأخبار ولا يحتاج منشورات. ترجم النص التالي (عنوان وبعده متن) من اللهجة العراقية إلى ${lang} بأسلوب طبيعي. رجّع الجواب كـ JSON بهذا الشكل وبدون أي كلام ثاني: {"t":"العنوان","b":"المتن"}\n\nالعنوان: ${D.title}\n\nالمتن:\n${D.text}`;
  try {
   const txt = await http(U.ai, JSON.stringify({ task: "chat", messages: [{ role: "user", content: prompt }], context: [`مهمة ترجمة: المستخدم يريد ترجمة نص عربي إلى ${lang} فقط. نفّذ الترجمة مباشرة.`] }));
   const out = JSON.parse(txt).text || ""; const m = out.match(/\{[\s\S]*\}/);
   tr = m ? JSON.parse(m[0]) : null;
   if (tr && tr.t) LS.set(key, tr); else throw 0;
  } catch (e) { toast(t("trFail")); btn.disabled = false; btn.lastChild.textContent = t("translate"); return; }
  btn.disabled = false;
 }
 const ltr = S.lang === "en";
 $("#dT").textContent = tr.t; $("#dB").textContent = tr.b || "";
 $("#dT").className = ltr ? "" : "rtl"; $("#dB").className = "body" + (ltr ? "" : " rtl"); $("#dT").style.direction = $("#dB").style.direction = ltr ? "ltr" : "rtl";
 $("#dT").style.fontFamily = $("#dB").style.fontFamily = S.lang === "ku" ? "Kufi,Cairo,sans-serif" : "";
 btn.dataset.on = "1"; btn.lastChild.textContent = t("original");
}
function toggleSave() {
 const p = curPost; if (!p) return; vib();
 if (saved.has(p.sc)) { saved.delete(p.sc); toast(t("unsavedT")); } else { saved.add(p.sc); toast(t("savedT")); }
 LS.set("saved", [...saved]);
 $$(`[data-a="save"]`).forEach(b => { const on = saved.has(p.sc); if (b.closest(".acts")) b.firstChild.innerHTML = on ? IC.saved : IC.save; else b.innerHTML = on ? IC.saved : IC.save; });
 if (filter === "saved") renderHome();
}

/* share as image */
function loadImg(src) { return new Promise(r => { if (!src) return r(null); const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }); }
function wrap(ctx, text, max) { const w = text.split(" "), L = []; let l = ""; for (const x of w) { const tst = l ? l + " " + x : x; if (ctx.measureText(tst).width > max && l) { L.push(l); l = x; } else l = tst; } if (l) L.push(l); return L; }
async function shareImage(p) {
 const D = P(p), url = igUrl(p);
 try {
  await document.fonts.load("900 60px Cairo");
  const c = $("#cv"), x = c.getContext("2d"), W = 1080, H = 1350;
  x.fillStyle = "#09090B"; x.fillRect(0, 0, W, H);
  const img = await loadImg(U.thumb(p.sc)) || await loadImg(p.th);
  if (img) { const s = Math.max(W / img.width, H / img.height); x.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2 - 120, img.width * s, img.height * s); }
  else { const g = x.createRadialGradient(W, 0, 0, W, 0, 1100); g.addColorStop(0, acc(p) === "sidk" ? "rgba(122,53,214,.7)" : "rgba(255,106,0,.6)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  const g2 = x.createLinearGradient(0, H * .35, 0, H); g2.addColorStop(0, "rgba(9,9,11,0)"); g2.addColorStop(.45, "rgba(9,9,11,.85)"); g2.addColorStop(1, "#09090B");
  x.fillStyle = g2; x.fillRect(0, 0, W, H);
  x.direction = "rtl"; x.textAlign = "right";
  // badge
  x.save(); x.translate(W - 70, 790); x.rotate(-.035);
  x.font = "900 34px Cairo"; const bt = acc(p) === "sidk" ? "صدك لو جذب؟" : "السالفة بدقيقة"; const bw = x.measureText(bt).width + 44;
  x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(-bw + 6, 8, bw, 58); x.fillStyle = acc(p) === "sidk" ? "#7A35D6" : "#FF6A00"; x.fillRect(-bw, 0, bw, 58);
  x.fillStyle = acc(p) === "sidk" ? "#fff" : "#0A0A0C"; x.fillText(bt, -22, 42); x.restore();
  // title
  x.font = "900 64px Cairo"; x.fillStyle = "#fff";
  const lines = wrap(x, D.title, W - 140).slice(0, 4); lines.forEach((l, i) => x.fillText(l, W - 70, 920 + i * 92));
  // footer
  x.fillStyle = "rgba(255,255,255,.1)"; x.fillRect(70, H - 170, W - 140, 2);
  x.save(); x.translate(W - 70, H - 78); x.rotate(-.07); x.textAlign = "right";
  x.font = "900 52px Cairo"; x.fillStyle = "#fff"; x.fillText("سالفة", 0, -6);
  const gb = x.createLinearGradient(-150, 0, 0, 0); gb.addColorStop(0, "#7A35D6"); gb.addColorStop(.5, "#7A35D6"); gb.addColorStop(.5, "#FF6A00"); gb.addColorStop(1, "#FF6A00");
  x.fillStyle = "#2A0F3D"; x.fillRect(-146, 12, 146, 34); x.fillStyle = gb; x.fillRect(-150, 6, 146, 34);
  x.fillStyle = "#fff"; x.beginPath(); x.moveTo(-84, 13); x.lineTo(-84, 33); x.lineTo(-68, 23); x.fill(); x.restore();
  x.textAlign = "left"; x.direction = "ltr"; x.font = "800 30px Cairo"; x.fillStyle = "rgba(255,255,255,.85)";
  x.fillText(t("shareCard"), 70, H - 98); x.font = "700 26px Cairo"; x.fillStyle = "#FF8A3D"; x.fillText(U.dl.replace("https://", ""), 70, H - 58);
  const b64 = c.toDataURL("image/jpeg", .9).split(",")[1];
  const text = `${D.title}\n\n${url}\n\n${t("shareText")}\n${U.dl}`;
  if (N && N.shareImage) return nat("shareImage", b64, text);
  shareText(text);
 } catch (e) { shareText(`${D.title}\n\n${url}\n\n${t("shareText")}`, U.dl); }
}

/* ================= reels viewer ================= */
let rvList = [], io, rvCur = -1, muted = false;
const hasVid = p => isVid(p);
function slide(p, k) {
 const v = hasVid(p);
 return `<section class="rs${v ? " v" : ""}" data-k="${k}">
  <div class="fr">${cover(p, 26)}</div>
  ${v ? `<video playsinline loop preload="none" poster="${esc(U.thumb(p.sc))}" data-src="${esc(U.vid(p.sc))}"></video><div class="tapz"></div><span class="pz">${IC.play}</span><div class="prog"><i></i></div><span class="ld"></span>`
      : `<button class="igb" data-open="${igUrl(p)}">${IC.ig}<span>${t("watchOnIg")}</span></button>`}
  <div class="shade"></div>
  <div class="info"><div class="who"><span class="av ${acc(p)}"></span><b>${t(acc(p))}</b><small>${ago(p.ts)}</small></div><h2>${esc(P(p).title)}</h2>${P(p).ex ? `<p class="cap">${esc(P(p).ex)}</p>` : ""}</div>
  <div class="acts">
   <button data-a="save" data-sc="${esc(p.sc)}" data-nopen="1"><span>${saved.has(p.sc) ? IC.saved : IC.save}</span>${t("save")}</button>
   <button data-a="shareImg" data-nopen="1" data-sc="${esc(p.sc)}"><span>${IC.share}</span>${t("share")}</button>
   <button data-a="details" data-k="${k}"><span>${IC.info}</span>${t("details")}</button>
   <button data-open="${igUrl(p)}"><span>${IC.ig}</span>IG</button>
  </div></section>`;
}
function openReels(sc, push = true) {
 const base = list().length ? list() : POSTS;
 rvList = base.filter(isVid); if (!rvList.length) rvList = base;
 let i = Math.max(0, rvList.findIndex(p => p.sc === sc));
 if (rvList[i] && rvList[i].sc !== sc) { const p = POSTS.find(x => x.sc === sc); if (p) { rvList = [p, ...rvList]; i = 0; } }
 const L = $("#rvl"); L.innerHTML = rvList.map(slide).join("");
 $("#rvm").innerHTML = muted ? IC.mute : IC.vol;
 showOv("#rv", push); rvCur = -1;
 L.scrollTop = i * L.clientHeight;
 io?.disconnect();
 io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) activate(+e.target.dataset.k); }), { root: L, threshold: .65 });
 [...L.children].forEach(x => io.observe(x));
 requestAnimationFrame(() => activate(i));
}
function activate(k) {
 if (k === rvCur) return; rvCur = k; curPost = rvList[k];
 const L = $("#rvl");
 [...L.querySelectorAll("video")].forEach(v => { const s = +v.closest(".rs").dataset.k; if (s !== k) { v.pause(); if (Math.abs(s - k) > 2 && v.src) { v.removeAttribute("src"); v.load(); } } });
 [k + 1].forEach(j => { const v = L.children[j]?.querySelector("video"); if (v && !v.src) { v.preload = "auto"; v.src = v.dataset.src; } });
 const s = L.children[k], v = s?.querySelector("video"); if (!v) return;
 if (!v.src) v.src = v.dataset.src;
 v.muted = muted; v.currentTime = 0;
 s.classList.remove("paused");
 const pr = s.querySelector(".prog i");
 v.ontimeupdate = () => { if (v.duration) pr.style.transform = `scaleX(${v.currentTime / v.duration})`; };
 v.onwaiting = () => s.classList.add("buf"); v.onplaying = () => s.classList.remove("buf");
 v.onerror = () => { s.classList.remove("v", "buf"); s.querySelector(".pz")?.remove(); v.remove(); s.insertAdjacentHTML("beforeend", `<button class="igb" data-open="${igUrl(rvList[k])}">${IC.ig}<span>${t("watchOnIg")}</span></button>`); };
 const pl = v.play(); if (pl) pl.catch(() => { v.muted = muted = true; $("#rvm").innerHTML = IC.mute; v.play().catch(() => s.classList.add("paused")); });
}
let lastTap = 0;
function tapVideo(s, e) {
 const now = Date.now(), v = s.querySelector("video");
 if (now - lastTap < 280) { // double tap = save with heart burst
  clearTimeout(window._tp); lastTap = 0;
  const h = document.createElement("span"); h.className = "burst"; h.innerHTML = IC.saved;
  const r = s.getBoundingClientRect(); h.style.left = (e.clientX - r.left) + "px"; h.style.top = (e.clientY - r.top) + "px"; s.appendChild(h); setTimeout(() => h.remove(), 900);
  curPost = rvList[+s.dataset.k]; if (!saved.has(curPost.sc)) toggleSave(); else vib();
  return;
 }
 lastTap = now;
 window._tp = setTimeout(() => { if (!v) return; if (v.paused) { v.play(); s.classList.remove("paused"); } else { v.pause(); s.classList.add("paused"); } vib(); }, 280);
}
function closeReels() { $$("#rvl video").forEach(v => { v.pause(); v.removeAttribute("src"); v.load(); }); }

/* ================= about ================= */
function openAbout() {
 const A = t("aboutX");
 $("#pn").innerHTML = `<button class="xb" data-a="back">${IC.down}</button>
 <div class="ab-hero"><div class="ab-glow"></div><div class="logo ab-logo"><span class="w">سالفة</span><span class="b2"><em class="p">صدك لو جذب؟</em><em class="o">بدقيقة</em></span></div><p>${A.tag}</p></div>
 <div class="ab">
  <h2>${A.whoT}</h2><p>${A.who}</p>
  <div class="ab-pages">
   <div class="pg salfa"><b>${t("salfa")}</b><small>${A.salfa}</small></div>
   <div class="pg sidk"><b>${t("sidk")}</b><small>${A.sidk}</small></div>
  </div>
  <h2>${A.valT}</h2>
  <div class="vals">${A.vals.map(([i, h, d]) => `<div class="val"><span>${i}</span><div><b>${h}</b><small>${d}</small></div></div>`).join("")}</div>
  <h2>${A.contactT}</h2><p>${A.contact}</p>
  <div class="dact"><button class="btn pr" data-open="https://ig.me/m/salfa.bdaqiqa">${IC.ig}${A.dm}</button><button class="btn" data-open="https://salfa-bdaqiqa.vercel.app">${A.site}</button></div>
  <p class="ab-foot">${t("version", nat("version") || "web")} · © 2026 ${t("salfa")}</p>
 </div>`;
 $("#pn").scrollTop = 0; showOv("#sheet", true);
}

/* ================= overlays + nav ================= */
const stack = [];
function showOv(sel, push) { const e = $(sel); e.classList.add("on"); if (!stack.includes(sel)) stack.push(sel); if (push) history.pushState({ ov: sel }, ""); }
function closeTop() {
 const sel = stack.pop(); if (!sel) return false; const e = $(sel); e.classList.remove("on");
 if (sel === "#rv") { closeReels(); setTimeout(() => { if (!e.classList.contains("on")) { $("#rvl").innerHTML = ""; io?.disconnect(); } }, 350); }
 if (sel === "#srch") $("#q").blur();
 return true;
}
window.addEventListener("popstate", () => { closeTop(); });
function back() { if (stack.length) { history.back(); return true; } if (cur !== "home") { go("home"); return true; } return false; }
function movePill(anim = true) {
 const btns = $$("nav button"), i = btns.findIndex(b => b.dataset.v === cur), pill = $("#pill");
 if (!anim) pill.style.transition = "none";
 pill.style.transform = `translateX(${(T.dir === "rtl" ? -1 : 1) * i * 100}%)`;
 if (!anim) requestAnimationFrame(() => pill.style.transition = "");
}
function go(v) {
 if (v === cur) { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
 vib();
 const order = ["home", "zubda", "news", "live", "more"], dir = order.indexOf(v) > order.indexOf(cur) ? 1 : -1;
 cur = v; document.documentElement.style.setProperty("--vdir", dir * (T.dir === "rtl" ? -1 : 1));
 $$(".view").forEach(e => e.classList.toggle("on", e.id === "v-" + v));
 document.body.classList.remove("hid");
 $$("nav button").forEach(b => b.classList.toggle("on", b.dataset.v === v));
 movePill(); window.scrollTo(0, 0);
 if (v === "live" && !$("#lvf").src) $("#lvf").src = U.live;
 if (v === "news") { renderNews(); const it = NEWS && NEWS.items && NEWS.items[0]; if (it) LS.set("newsSeen", it.id); $("#nDot").classList.add("hide"); }
 if (v === "zubda") { renderZubda(); if (ZUB && ZUB.date) LS.set("zSeen", ZUB.date); $("#zDot").classList.add("hide"); }
}

/* ================= search ================= */
function doSearch() {
 const q = $("#q").value.trim(), r = $("#sres");
 if (q.length < 2) { r.innerHTML = empty(IC.search, "", t("searchHint")); return; }
 const k = q.toLowerCase(), L = POSTS.filter(p => (p.cap || "").toLowerCase().includes(k)).slice(0, 40);
 r.innerHTML = L.length ? L.map(card).join("") : empty(IC.search, "", t("noResults", esc(q)));
}

/* ================= settings ui ================= */
function renderPrefs() { $$(".sw").forEach(s => s.classList.toggle("on", !!S[s.dataset.k])); }
function rerenderAll() { applyLang(); renderHome(); renderTicker(); renderZubda(); if (cur === "news") renderNews(); $("#ver").textContent = t("version", nat("version") || "web"); }

/* ================= events ================= */
document.addEventListener("click", e => {
 const tgt = e.target;
 const a = tgt.closest("[data-a]");
 if (a) {
  const act = a.dataset.a;
  if (act === "back") { history.back(); return; }
  if (act === "search") { vib(); showOv("#srch", true); doSearch(); setTimeout(() => $("#q").focus(), 250); return; }
  if (act === "allReels") { const L = list(); if (L[0]) openReels(L[0].sc); return; }
  if (act === "translate") { translatePost(a); return; }
  if (act === "save") { if (a.dataset.sc) curPost = POSTS.find(p => p.sc === a.dataset.sc); toggleSave(a); return; }
  if (act === "shareImg") { vib(); const p = a.dataset.sc ? POSTS.find(x => x.sc === a.dataset.sc) : curPost; if (p) shareImage(p); return; }
  if (act === "shareApp") { shareText(t("shareText"), U.dl); return; }
  if (act === "details") { const p = rvList[+a.dataset.k]; if (p) { $("#rvl video")?.pause; $$("#rvl video").forEach(v => v.pause()); openPost(p.sc); } return; }
  if (act === "mute") { muted = !muted; a.innerHTML = muted ? IC.mute : IC.vol; $$("#rvl video").forEach(v => v.muted = muted); vib(); return; }
  if (act === "about") { openAbout(); return; }
 }
 const o = tgt.closest("[data-open]"); if (o) { vib(); open(o.dataset.open); return; }
 const l = tgt.closest("[data-link]"); if (l) { vib(); open(l.dataset.link); return; }
 const rl = tgt.closest("[data-reel]"); if (rl) { vib(); openReels(rl.dataset.reel); return; }
 const tz = tgt.closest(".rs .tapz"); if (tz) { tapVideo(tz.closest(".rs"), e); return; }
 const cp = tgt.closest(".rs .info"); if (cp) { cp.classList.toggle("open"); return; }
 const c = tgt.closest("[data-sc]"); if (c && !c.dataset.nopen) { vib(); if ($("#srch").classList.contains("on")) { stack.splice(stack.indexOf("#srch"), 1); $("#srch").classList.remove("on"); history.replaceState({ ov: "#sheet" }, ""); openPost(c.dataset.sc, false); } else openPost(c.dataset.sc); return; }
 const nb = tgt.closest("nav button"); if (nb) { go(nb.dataset.v); return; }
 const rr = tgt.closest("#rail .rl"); if (rr) { vib(); filter = rr.dataset.f; renderHome(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
 const gg = tgt.closest("[data-go]"); if (gg) { go(gg.dataset.go); return; }
 const bc = tgt.closest("#bchips .chip"); if (bc) { vib(); bcat = bc.dataset.c; renderNews(); return; }
 const sw = tgt.closest(".sw"); if (sw) { vib(); const k = sw.dataset.k; S[k] = !S[k]; renderPrefs(); saveS(); if (S[k]) nat("requestNotif"); toast(S[k] ? t("notifOn") : t("notifOff")); return; }
 const sg = tgt.closest(".seg button"); if (sg) {
  vib(); const id = sg.parentElement.id, v = sg.dataset.v;
  if (id === "sLang") { S.lang = v; saveS(); rerenderAll(); }
  if (id === "sTheme") { S.theme = v; saveS(); applyTheme(); }
  if (id === "sFs") { S.fs = v; saveS(); applyTheme(); }
  return;
 }
});
$("#hlogo").onclick = () => { go("home"); window.scrollTo({ top: 0, behavior: "smooth" }); };
$("#q").addEventListener("input", () => { clearTimeout(window._sq); window._sq = setTimeout(doSearch, 160); });
let lastY = 0;
window.addEventListener("scroll", () => {
 const y = scrollY;
 if (cur === "home" && innerHeight + y > document.body.offsetHeight - 900) more();
 if (Math.abs(y - lastY) > 8) { document.body.classList.toggle("hid", y > lastY && y > 140); lastY = y; }
 document.body.classList.toggle("scr", y > 6);
}, { passive: true });

/* pull to refresh */
let y0 = null, pull = 0; const ptr = $("#ptr");
addEventListener("touchstart", e => { if (scrollY <= 0 && !stack.length && cur !== "live" && $("#ob").classList.contains("hide")) y0 = e.touches[0].clientY; }, { passive: true });
addEventListener("touchmove", e => { if (y0 == null) return; pull = Math.max(0, e.touches[0].clientY - y0); if (pull > 0) { ptr.style.opacity = Math.min(1, pull / 110); ptr.style.transform = `translateY(${Math.min(pull * .5, 90) - 80}px) rotate(${pull * 2}deg)`; } }, { passive: true });
addEventListener("touchend", async () => { if (y0 == null) return; y0 = null; if (pull > 130) { vib(); ptr.classList.add("spin"); ptr.style.transform = "translateY(10px)"; await refresh(); toast(t("refreshed")); } ptr.classList.remove("spin"); ptr.style.opacity = 0; ptr.style.transform = ""; pull = 0; });

async function refresh() {
 await Promise.all([loadPosts().catch(() => {}), loadNews(), loadZubda(), loadVids()]);
 renderHome(); renderTicker(); renderZubda(); if (cur === "news") renderNews();
}

/* ================= intro ================= */
function introSound() {
 if (!N || nat("isSilent") !== false) return;
 try {
  const ac = new (window.AudioContext || window.webkitAudioContext)(), now = ac.currentTime + .05, out = ac.createGain();
  out.gain.value = .55; out.connect(ac.destination);
  const len = ac.sampleRate * .7, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(i / len, 1.6) * (1 - i / len) * 2.4;
  const ns = ac.createBufferSource(); ns.buffer = buf; const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = .9;
  bp.frequency.setValueAtTime(300, now + .1); bp.frequency.exponentialRampToValueAtTime(3200, now + .7);
  ns.connect(bp).connect(out); ns.start(now + .1);
  const o = ac.createOscillator(), g = ac.createGain(); o.type = "sine";
  o.frequency.setValueAtTime(120, now + .76); o.frequency.exponentialRampToValueAtTime(42, now + 1.4);
  g.gain.setValueAtTime(0, now + .75); g.gain.linearRampToValueAtTime(.9, now + .78); g.gain.exponentialRampToValueAtTime(.001, now + 1.6);
  o.connect(g).connect(out); o.start(now + .75); o.stop(now + 1.7);
  [1318.5, 1760, 2637].forEach((f, i) => { const s = ac.createOscillator(), sg = ac.createGain(); s.type = "triangle"; s.frequency.value = f; sg.gain.setValueAtTime(0, now + .86 + i * .07); sg.gain.linearRampToValueAtTime(.12, now + .88 + i * .07); sg.gain.exponentialRampToValueAtTime(.001, now + 1.6 + i * .1); s.connect(sg).connect(out); s.start(now + .86 + i * .07); s.stop(now + 1.9); });
 } catch (e) {}
}
function endIntro() {
 const i = $("#intro"); if (i.classList.contains("out")) return;
 if (!S.onboarded) { $("#ob").style.animation = "none"; startOnboarding(); }
 else { const pend = nat("pendingPost"); if (pend) setTimeout(() => route(pend), 300); }
 i.classList.add("out"); setTimeout(() => i.remove(), 600);
}

/* ================= onboarding ================= */
let obi = 0;
function startOnboarding() {
 const ob = $("#ob"); ob.classList.remove("hide"); obi = 0; obRender();
 $$(".fl").forEach(b => b.classList.toggle("on", !!S["f_" + b.dataset.follow]));
}
function obRender() {
 $(".ob-track").style.transform = `translateX(${(T.dir === "rtl" ? 1 : -1) * obi * 100}%)`;
 $$(".ob-prog i").forEach((e, k) => e.classList.toggle("on", k <= obi));
 const nx = $(".ob-next"); nx.textContent = obi === 2 ? t("enableNotif") : t("next");
 $(".ob-later").classList.toggle("hide", obi !== 2); $(".ob-skip").classList.toggle("hide", obi === 2);
}
function finishOb(askNotif) {
 S.onboarded = true; saveS(); if (askNotif) nat("requestNotif");
 const ob = $("#ob"); ob.style.transition = "opacity .45s, transform .45s"; ob.style.opacity = "0"; ob.style.transform = "scale(1.04)";
 setTimeout(() => ob.classList.add("hide"), 460); renderHome();
}
$("#ob").addEventListener("click", e => {
 const lb = e.target.closest("[data-lang]"); if (lb) { vib(); S.lang = lb.dataset.lang; saveS(); rerenderAll(); obRender(); return; }
 const fb = e.target.closest("[data-follow]"); if (fb) { vib(); const k = "f_" + fb.dataset.follow; S[k] = !S[k]; fb.classList.toggle("on", S[k]); saveS(); return; }
 if (e.target.closest(".ob-next")) { vib(); if (obi === 1 && !followed().length) { toast(t("pickOne")); return; } if (obi < 2) { obi++; obRender(); } else finishOb(true); return; }
 if (e.target.closest(".ob-later")) { finishOb(false); return; }
 if (e.target.closest(".ob-skip")) { finishOb(false); return; }
});

/* ================= native hooks ================= */
function route(sc) {
 if (!sc) return;
 if (sc === "@zubda") { go("zubda"); return; }
 const tr = () => POSTS.length ? openPost(sc) : setTimeout(tr, 300); tr();
}
window.SalfaApp = {
 openPost: sc => route(sc),
 go, refresh, back,
 _http: (id, ok, text) => { const p = pend[id]; if (!p) return; delete pend[id]; ok ? p.res(text) : p.rej(text); }
};

/* ================= boot ================= */
(async function boot() {
 $("#intro").insertAdjacentHTML("afterbegin", '<div class="in-flash"></div>');
 applyLang(); applyTheme(); renderPrefs(); saveS(); document.fonts.load("16px Kufi").catch(() => {});
 $("#ver").textContent = t("version", nat("version") || "web");
 introSound();
 $("#intro").addEventListener("click", endIntro);
 const introDone = new Promise(r => setTimeout(r, 2500));
 if (POSTS.length) { renderHome(); renderTicker(); renderZubda(); } else skeleton();
 refresh().catch(() => {}).finally(() => { if (!POSTS.length) renderHome(); });
 await introDone; endIntro();
 setInterval(() => loadNews().then(() => { renderTicker(); if (cur === "news") renderNews(); }), 90000);
 document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
 $("#lvf").addEventListener("load", () => $(".lv-ph")?.remove());
})();
})();
