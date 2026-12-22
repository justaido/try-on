const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const small = matchMedia("(max-width: 820px)");

/* Бренды. m и l выбирают условные цены: масс-маркет и люкс */
const BRANDS = { "Zara":"m", "Prada":"l", "Stradivarius":"m", "Gucci":"l", "Dior":"l", "Massimo Dutti":"m", "Cartier":"l", "Loewe":"l",
  "Saint Laurent":"l", "Mango":"m", "Bottega Veneta":"l", "Miu Miu":"l", "Jacquemus":"l", "Chanel":"l" };
const PRICE = { m:{ watch:"39 990 ₸", bag:"29 990 ₸" }, l:{ watch:"1 900 000 ₸", bag:"1 450 000 ₸" } };
let brand = "Zara";

/* буквы ценника поднимаются по одной */
function letters(e, name) {
  e.replaceChildren(...[...name].map((ch, n) => { const u = document.createElement("u"); u.textContent = ch === " " ? "\u00a0" : ch; u.style.setProperty("--n", n); return u; }));
}
function wear(name) {
  name = name.trim().replace(/\s+/g, " ").slice(0, 24);
  if (!name) return false;
  name = Object.keys(BRANDS).find(b => b.toLowerCase() === name.toLowerCase()) || name;
  brand = name;
  $$("[data-brand]").forEach(e => { e.closest(".call") ? letters(e, name) : e.textContent = name; e.classList.toggle("long", name.length > 9); });
  $$("[data-price]").forEach(e => e.textContent = BRANDS[name] ? PRICE[BRANDS[name]][e.dataset.price] : "ваша цена");
  $$("#names button, .chips button").forEach(b => b.setAttribute("aria-pressed", b.textContent === name));
  const w = $("#worn span"); w.classList.remove("new"); void w.offsetWidth; w.classList.add("new");
  fit(); sides();
  return true;
}

/* Имя любой длины занимает ширину кадра */
const pen = document.createElement("canvas").getContext("2d");
function fit() {
  const vw = innerWidth, vh = innerHeight;
  pen.font = "100px 'Tenor Sans', Commissioner, sans-serif";
  const w = pen.measureText(brand).width / 100;
  $$("[data-fit]").forEach(e => {
    const wall = e.dataset.fit === "wall";
    const width = vw * (wall ? (small.matches ? .76 : .7) : +e.dataset.fit);
    e.style.fontSize = Math.min(width / w, vh * (wall ? .36 : .42), vw * .3) + "px";
  });
}

/* Кадр закрывает экран, а метка остаётся на вещи */
function cover() {
  const vw = innerWidth;
  $$("[data-cover]").forEach(l => {
    const vh = l.closest(".stage").offsetHeight;
    const r = +(small.matches && l.dataset.coverM || l.dataset.cover), [x, y] = (small.matches ? l.dataset.posM : l.dataset.pos).split(" ").map(Number);
    const W = Math.max(vw, vh * r), H = W / r, left = clamp(vw / 2 - x * W, vw - W, 0), top = clamp(vh / 2 - y * H, vh - H, 0);
    l.style.cssText = `width:${W}px;height:${H}px;left:${left}px;top:${top}px`;
    const c = $(".call", l);
    if (c) {
      const [cx, cy] = (small.matches && c.dataset.atM || c.dataset.at).split(" ").map(Number);
      c.style.left = cx * 100 + "%"; c.style.top = cy * 100 + "%";
      l.style.setProperty("--ox", cx * 100 + "%"); l.style.setProperty("--oy", cy * 100 + "%");
      c._x = left + cx * W;
    }
    const wall = $(".wall", l);
    if (wall) { wall.style.left = -left + "px"; wall.style.width = vw + "px"; wall.style.top = -top + vh * (small.matches ? .12 : .13) + "px"; }
  });
  sides();
}
function sides() {
  $$(".call").forEach(c => {
    const d = $("div", c), right = innerWidth - c._x - 16, w = d.offsetWidth;
    d.style.left = (w <= right ? 0 : Math.max(16 - c._x, right - w)) + "px";
  });
}

/* Первая часть: сцены догоняют прокрутку с инерцией */
const scenes = $$("[data-scene]").map(el => ({ el, p: -1, to: 0, on: true }));
scenes.forEach(s => new IntersectionObserver(([e]) => s.on = e.isIntersecting, { rootMargin: "20% 0px" }).observe(s.el));
const words = $("[data-words]");
words.innerHTML = words.textContent.trim().split(/ +/).map(w => `<span>${w}</span>`).join(" ");
const wordEls = $$("span", words), reel = $$(".reel img"), acts = $$(".acts article"), bar = $("#bar"), title = $(".title");
let lastY = 0, up = false;
function onScene(s) {
  s.el.style.setProperty("--p", s.p.toFixed(4));
  if (s.el.classList.contains("words")) wordEls.forEach((w, i) => w.classList.toggle("on", s.p * 1.25 > i / wordEls.length));
  if (s.el.classList.contains("open")) title.classList.toggle("off", s.p > .16);
}

/* Вторая часть: одна прокрутка открывает одну страницу, сцена проигрывается сама */
const deck = $("#deck"), slides = $$(".slide", deck);
let stops = [], cur = -1, moving = 0, play = null, H = innerHeight;
slides.forEach(s => $$(".rise", s).forEach((e, i) => e.style.setProperty("--i", i)));
const typing = () => document.activeElement?.tagName === "INPUT";
const dialog = () => $("dialog[open]");
function measure() {
  H = innerHeight; stops = [];
  let y = deck.offsetTop;
  for (const el of slides) {
    const h = el.offsetHeight, n = +el.dataset.steps || 0;
    el.style.top = Math.min(0, H - h) + "px";
    if (n) for (let i = 0; i < n; i++) stops.push({ y: y + (h - H) * i / (n - 1), el, step: i });
    else { stops.push({ y, el }); for (let d = H * .8; h - H > 8; d += H * .8) { stops.push({ y: y + Math.min(d, h - H), el }); if (d >= h - H) break; } }
    y += h;
  }
}
function activate(i) {
  const was = stops[cur]?.el, s = stops[i], el = s?.el;
  cur = i;
  if (el && el !== was) {
    el.classList.add("active"); el.classList.remove("tagged");
    if (el.dataset.play) { el.style.setProperty("--p", 0); play = { el, t0: performance.now() + (calm ? -1e5 : 450), ms: +el.dataset.play }; }
  }
  if (s?.step !== undefined) [reel, acts].forEach(a => a.forEach((e, k) => e.classList.toggle("on", k === s.step)));
  const k = slides.indexOf(el);
  slides.forEach((e, n) => e.classList.toggle("far", k > 0 && n < k - 1));
}
/* ценник появляется, когда кадр уже в фокусе; цена набирает сумму */
function tag(el) {
  const e = $("[data-price]", el), full = e?.textContent, sum = +full?.replace(/\D/g, "");
  el.classList.add("tagged");
  if (!e || !sum || calm) return;
  const t0 = performance.now() + 1550;
  let shown = full;
  const step = t => {
    if (e.textContent !== shown) return; /* бренд сменили по ходу */
    const x = clamp((t - t0) / 1500);
    const done = x >= 1 || !el.classList.contains("tagged"), n = Math.round(sum * (1 - (1 - x) ** 4) / 10) * 10;
    e.textContent = shown = done ? full : String(n).replace(/\B(?=(\d{3})+$)/g, " ") + " ₸";
    if (!done) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
/* после перехода прошлая страница готовится сыграть заново */
function rest() {
  const el = stops[cur]?.el;
  slides.forEach(e => { if (e !== el) { e.classList.remove("active", "tagged"); if (e.dataset.play) e.style.setProperty("--p", 0); } });
}
let yields = false, startedAt = 0, queued = 0;
function go(i, soft = false) {
  cancelAnimationFrame(ride); cancelAnimationFrame(moving);
  i = Math.min(i, stops.length - 1);
  const from = scrollY, to = i < 0 ? deck.offsetTop - H : stops[i].y, t0 = performance.now(), ms = calm ? 1 : 1150;
  if (i < 0) i = -1;
  if (i !== cur) activate(i);
  yields = soft; startedAt = t0; queued = 0;
  if (touch) document.documentElement.style.overflow = "hidden";
  const ease = x => x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2;
  const step = t => {
    const x = clamp((t - t0) / ms); scrollTo(0, from + (to - from) * ease(x));
    if (x < 1) moving = requestAnimationFrame(step);
    else { moving = 0; if (touch) document.documentElement.style.overflow = ""; else release(); rest(); if (queued) next(queued); }
  };
  moving = requestAnimationFrame(step);
}
const inDeck = () => cur >= 0 || scrollY >= deck.offsetTop - 2;
const peeks = () => scrollY > deck.offsetTop - H * .9;
const next = d => cur < 0 ? go(d > 0 ? 0 : -1) : go(cur + d);

/* Один жест колеса или трекпада листает одну страницу.
   Жест начинается после паузы, при смене направления или когда скорость снова растёт на фоне затухающей инерции */
const gest = { at: 0, dir: 0, peak: 0, low: 0, fading: false, armed: false, sum: 0 };
let heldAt = 0;
/* инерция, начатая до слайдов, уже не отменяется через preventDefault: прокрутка запирается, пока она не стихнет */
function hold() { heldAt = performance.now(); document.documentElement.style.overflow = "hidden"; setTimeout(release, 160); }
function release() { if (!moving && performance.now() - heldAt > 150) document.documentElement.style.overflow = ""; }
addEventListener("wheel", e => {
  if (dialog()) return;
  if (e.ctrlKey || !(inDeck() || e.deltaY > 0 && peeks())) return;
  e.cancelable ? e.preventDefault() : hold();
  const d = Math.abs(e.deltaY) * (e.deltaMode ? 30 : 1), dir = Math.sign(e.deltaY), now = performance.now(), g = gest;
  if (!dir) return;
  if (now - g.at > 120 || dir !== g.dir || g.fading && d > g.low * 1.8 + 4) Object.assign(g, { dir, peak: d, low: d, fading: false, armed: true, sum: 0 });
  else {
    g.peak = Math.max(g.peak, d);
    if (d < g.peak * .6) { g.low = g.fading ? Math.min(g.low, d) : d; g.fading = true; }
  }
  g.at = now; g.sum += d;
  const rolling = !moving && !g.fading && d >= 20 && d >= g.peak * .9;
  if (!(g.armed && g.sum >= 4 || rolling)) return;
  g.armed = false;
  if (!moving || yields) next(dir);
  else if (now - startedAt > 600) queued = dir;
}, { passive: false });

let touch = false, ty = 0, tx = 0, swiped = false;
addEventListener("touchstart", e => { touch = true; ty = e.touches[0].clientY; tx = e.touches[0].clientX; swiped = false; }, { passive: true });
addEventListener("touchmove", e => {
  if (dialog() || e.touches.length > 1 || !(inDeck() || moving)) return;
  if (e.cancelable) e.preventDefault();
  const d = ty - e.touches[0].clientY;
  if (!swiped && !moving && Math.abs(d) > 36 && Math.abs(d) > Math.abs(tx - e.touches[0].clientX)) { swiped = true; document.activeElement?.blur(); next(Math.sign(d)); }
}, { passive: false });

addEventListener("keydown", e => {
  if (typing() || dialog() || e.metaKey || e.ctrlKey || e.altKey) return;
  const onButton = document.activeElement?.tagName === "BUTTON";
  const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key] || (e.key === " " && !onButton ? (e.shiftKey ? -1 : 1) : 0);
  if (e.key === "Home" && inDeck()) { activate(-1); rest(); return; }
  if (e.key === "End") { e.preventDefault(); if (!moving) go(stops.length - 1); return; }
  if (!d || !(inDeck() || d > 0 && peeks())) return;
  e.preventDefault(); if (!moving) next(d);
});
/* полоса прокрутки, инерция пальца, возврат на страницу */
let idle = 0;
function settle() {
  if (moving || typing() || dialog()) return;
  const y = scrollY, top = deck.offsetTop;
  if (y < top - 2) {
    if (cur >= 0) { activate(-1); rest(); }
    if (y > top - H + 4) go(up ? -1 : 0, true);
    return;
  }
  const i = stops.reduce((b, s, k) => Math.abs(s.y - y) < Math.abs(stops[b].y - y) ? k : b, 0);
  if (i !== cur || Math.abs(stops[i].y - y) > 1.5) go(cur < 0 && y < top + H ? 0 : i, true);
}
addEventListener("scroll", () => {
  if (moving) return;
  if (cur < 0 && scrollY >= deck.offsetTop && scrollY < deck.offsetTop + H && !dialog()) return go(0);
  clearTimeout(idle); idle = setTimeout(settle, 160);
}, { passive: true });

function frame(t) {
  const vh = innerHeight;
  for (const s of scenes) {
    if (!s.on) continue;
    const r = s.el.getBoundingClientRect();
    s.to = clamp(-r.top / (r.height - vh));
    const n = s.p < 0 || calm ? s.to : Math.abs(s.to - s.p) < .0004 ? s.to : s.p + (s.to - s.p) * .085;
    if (n !== s.p) { s.p = n; onScene(s); }
  }
  if (play) {
    const x = clamp((t - play.t0) / play.ms);
    play.el.style.setProperty("--p", (x * .55 + .45 * (1 - (1 - x) ** 2)).toFixed(4));
    if (x > .5 && $(".call", play.el) && !play.el.classList.contains("tagged")) tag(play.el);
    if (x >= 1) play = null;
  }
  const y = scrollY; if (Math.abs(y - lastY) > 3) { up = y < lastY; lastY = y; }
  const now = stops[cur]?.el, last = now === slides.at(-1);
  bar.classList.toggle("on", now ? !last : y > vh * 1.4 && (up || scenes.some(s => { const r = s.el.getBoundingClientRect(); return r.top <= 0 && r.bottom >= vh; })));
  bar.classList.toggle("dark", !!now?.classList.contains("light"));
  if (scenes[0].on) hero?.draw(t, clamp((scenes[0].p - .07) / .55));
  if (last || cur === stops.length - 2) finale?.draw(t, 0);
  requestAnimationFrame(frame);
}

/* Бархат: складки, ворс и свет считаются на видеокарте */
const FRAG = `precision highp float;
uniform vec2 R;uniform float T,O;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float H(float s,float y,float sd){
  float q=s*FOLDS+sd*7.+1.15*ns(vec2(s*2.6+sd*4.,y*.7+T*.05))+.10*sin(T*.32+s*9.+y*2.);
  float a=sin(q*6.2832);a=a*.5+.5;a=pow(a,.72);
  float b=sin(q*6.2832*2.13+1.7+y*.5)*.5+.5;
  return a*(.62+.3*ns(vec2(q*.55,3.)))+b*.2*ns(vec2(q*.7,y*1.6))+.12*ns(vec2(q*2.,y*3.));
}
void main(){
  vec2 u=gl_FragCoord.xy/R;float y=u.y,x=u.x,asp=R.x/R.y;
  float sd=step(.5,x);float d=sd>.5?1.-x:x;
  float o=O*O*(3.-2.*O);
  float w=.5*(1.-o*1.04)+.006+(.5*.10*sin(3.1416*clamp(O*1.15,0.,1.)))*pow(1.-y,1.6)+.004*sin(T*.4+y*5.+sd*2.)*step(.001,O);
  float s=d/max(w,.001);
  float px=1.5/R.x;
  float al=1.-smoothstep(w-px,w+px,d);
  float sc=min(1.,asp*.62);
  float ss=s*sc,e=.0016*sc;
  float h=H(ss,y,sd),dx=(H(ss+e,y,sd)-H(ss-e,y,sd))/(2.*e)/sc;
  if(sd>.5)dx=-dx;
  float tight=1.+1.1*o;
  vec3 n=normalize(vec3(-dx*.075*tight,.0,1.));
  vec3 L=normalize(vec3(-.55,.35,.62));
  float dif=max(dot(n,L),0.);
  float rim=pow(1.-n.z,1.35);
  float ao=mix(.16,1.,smoothstep(.02,.95,h));
  vec2 c=vec2((x-.5)*asp,y-.60);
  float spot=exp(-dot(c*vec2(.62,.95),c*vec2(.62,.95))*1.9);
  float nap=ns(gl_FragCoord.xy*vec2(.55,.16))*.5+ns(gl_FragCoord.xy*vec2(.9,.5))*.5;
  vec3 deep=vec3(.035,.006,.010),mid=vec3(.215,.026,.045),hi=vec3(.55,.15,.16);
  vec3 col=deep+mid*dif*ao*(.25+1.05*spot)+hi*rim*ao*(.05+.42*spot)*(.4+.6*dif);
  col*=.86+.28*nap;
  float edge=smoothstep(.10,.0,w-d)*smoothstep(.0,.12,O);
  col+=vec3(.75,.38,.18)*edge*.30*(.3+rim)*ao;
  col*=mix(1.,.45,smoothstep(.75,1.05,y))*mix(.5,1.,smoothstep(-.05,.28,y));
  col=pow(col,vec3(.92));
  col+=(h1(gl_FragCoord.xy+fract(T)*61.)-.5)*.022;
  float sh=(1.-smoothstep(w,w+.09,d))*.6*(1.-al);
  gl_FragColor=vec4(col*al,al+sh*(1.-al));
}`;
class Velvet {
  constructor(cv, folds) {
    this.cv = cv; const gl = this.gl = cv.getContext("webgl", { premultipliedAlpha: true, antialias: false });
    if (!gl) { cv.classList.add("flat"); return; }
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}"));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG.replace("FOLDS", folds.toFixed(1))));
    gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.u = ["R", "T", "O"].map(n => gl.getUniformLocation(p, n)); this.last = 0; this.k = 1; this.size();
  }
  size() {
    if (!this.gl) return;
    const k = Math.min(devicePixelRatio || 1, 1.5) * this.k;
    this.cv.width = Math.round(this.cv.offsetWidth * k); this.cv.height = Math.round(this.cv.offsetHeight * k);
    this.gl.viewport(0, 0, this.cv.width, this.cv.height);
  }
  draw(t, o) {
    if (!this.gl) { this.cv.style.opacity = 1 - o; return; }
    const dt = t - this.last; this.last = t;
    /* на слабой видеокарте бархат рисуется мельче, но плавно */
    if (dt > 34 && dt < 400) { if (++this.slow > 24 && this.k > .5) { this.k *= .75; this.slow = 0; this.size(); } } else this.slow = Math.max(0, (this.slow || 0) - .5);
    const g = this.gl; g.uniform2f(this.u[0], this.cv.width, this.cv.height); g.uniform1f(this.u[1], calm ? 3 : t / 1000 % 3600); g.uniform1f(this.u[2], o);
    g.drawArrays(g.TRIANGLES, 0, 3);
  }
}
const hero = new Velvet($("#velvet"), 8.5), finale = new Velvet($("#velvet2"), 8.5);

/* Медленный проезд к открытой сцене */
let ride = 0;
function glide(to, ms) {
  if (calm) return scrollTo(0, to);
  cancelAnimationFrame(ride);
  const from = scrollY, t0 = performance.now(), ease = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
  const step = t => { const x = clamp((t - t0) / ms); scrollTo(0, from + (to - from) * ease(x)); if (x < 1) ride = requestAnimationFrame(step); };
  ride = requestAnimationFrame(step);
}
["wheel", "touchstart", "keydown"].forEach(e => addEventListener(e, () => cancelAnimationFrame(ride), { passive: true }));

const dlg = $("#dlg");
$$(".try").forEach(f => {
  const inp = $("input", f), first = !!f.closest(".open");
  const pick = name => {
    if (!wear(name)) return inp.focus();
    inp.blur();
    if (dlg.contains(f)) dlg.close();
    else if (first) glide(($(".open").offsetHeight - innerHeight) * .66, 5200);
    else inp.value = "";
  };
  f.addEventListener("submit", e => { e.preventDefault(); pick(inp.value || (first ? brand : "")); });
  $(".chips", f)?.append(...["Zara", "Stradivarius", "Prada", "Gucci", "Dior"].map(n => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.onclick = () => { inp.value = n; pick(n); }; return b;
  }));
});
$("#change").onclick = () => { $("#b2").value = ""; dlg.showModal(); };
$("#who").onclick = () => $("#cred").showModal();
$$(".close").forEach(b => b.onclick = () => b.closest("dialog").close());
$("#names").append(...Object.keys(BRANDS).map(n => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.onclick = () => wear(n); return b; }));

const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
$$(".facts .rise").forEach(e => io.observe(e));

/* Фотографии: Open Images / Flickr, лицензия CC BY 2.0. Кадрированы, перекрашены, часть собрана в коллаж */
const CREDITS = [
 [
  "yusunkwon",
  "https://www.flickr.com/photos/yusunkwon/270242470",
  "headless dresswoman"
 ],
 [
  "Caitlin Regan",
  "https://www.flickr.com/photos/caitlinator/3009659704",
  "Not enough time."
 ],
 [
  "Jose A. Perez",
  "https://www.flickr.com/photos/nojofoto/14141273532",
  "untitled-248.jpg"
 ],
 [
  "Steven Depolo",
  "https://www.flickr.com/photos/stevendepolo/1077877816",
  "101_3959"
 ],
 [
  "Brian CK",
  "https://www.flickr.com/photos/digitalleica/5516913955",
  "L1050771"
 ]
];
$("#credits").append(...CREDITS.map(([a, u, t]) => { const l = document.createElement("li"), k = document.createElement("a"); k.href = u; k.textContent = `${a}, ${t}`; l.append(k); return l; }));
const lic = document.createElement("li"); lic.innerHTML = 'Лицензия <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>. Снимки кадрированы и перекрашены.'; $("#credits").append(lic);

let lastW = 0;
function layout() { if (typing() && innerWidth === lastW) return; fit(); cover(); measure(); if (cur >= 0 && !moving) { cur = Math.min(cur, stops.length - 1); scrollTo(0, stops[cur].y); } if (innerWidth !== lastW) { lastW = innerWidth; hero.size(); finale.size(); } }
addEventListener("resize", layout);
/* обновление страницы начинает сайт с начала */
history.scrollRestoration = "manual"; scrollTo(0, 0);
$$("form").forEach(f => f.reset());
wear("Zara"); layout();
document.fonts?.ready.then(() => { fit(); sides(); });
document.fonts?.load("20px 'Tenor Sans'", "Аa").then(() => { fit(); sides(); });
requestAnimationFrame(frame);
addEventListener("load", () => { measure(); settle(); });
