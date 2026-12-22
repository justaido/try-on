const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const small = matchMedia("(max-width: 820px)");

/* Бренды. m и l выбирают условные цены: масс-маркет и люкс */
const BRANDS = { "Zara":"m", "Prada":"l", "Stradivarius":"m", "Gucci":"l", "Dior":"l", "Massimo Dutti":"m", "Cartier":"l", "Loewe":"l",
  "Saint Laurent":"l", "Mango":"m", "Bottega Veneta":"l", "Miu Miu":"l", "Jacquemus":"l", "Chanel":"l" };
const PRICE = { m:{ watch:"39 990 ₸", bag:"29 990 ₸" }, l:{ watch:"1 900 000 ₸", bag:"1 450 000 ₸" } };
let brand = "Zara";

function wear(name) {
  name = name.trim().replace(/\s+/g, " ").slice(0, 24);
  if (!name) return false;
  name = Object.keys(BRANDS).find(b => b.toLowerCase() === name.toLowerCase()) || name;
  brand = name;
  $$("[data-brand]").forEach(e => { e.textContent = name; e.classList.toggle("long", name.length > 9); });
  $$("[data-price]").forEach(e => e.textContent = BRANDS[name] ? PRICE[BRANDS[name]][e.dataset.price] : "ваша цена");
  $$("#names button").forEach(b => b.setAttribute("aria-pressed", b.textContent === name));
  fit(); sides();
  try { sessionStorage.setItem("brand", name); } catch {}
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
  const vw = innerWidth, vh = $(".stage").offsetHeight;
  $$("[data-cover]").forEach(l => {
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
    d.style.left = (c.classList.contains("left") ? Math.max(16 - c._x, -w) : w <= right ? 0 : Math.max(16 - c._x, right - w)) + "px";
  });
}

/* Прокрутка: сцены догоняют палец с инерцией */
const scenes = $$("[data-scene]").map(el => ({ el, p: -1, to: 0, on: true }));
scenes.forEach(s => new IntersectionObserver(([e]) => s.on = e.isIntersecting, { rootMargin: "20% 0px" }).observe(s.el));
const words = $("[data-words]");
words.innerHTML = words.textContent.trim().split(/ +/).map(w => `<span>${w}</span>`).join(" ");
const wordEls = $$("span", words), reel = $$(".reel img"), acts = $$(".acts article"), bar = $("#bar"), title = $(".title");
let act = -1, lastY = 0, up = false;
function onScene(s) {
  s.el.style.setProperty("--p", s.p.toFixed(4));
  if (s.el.classList.contains("words")) wordEls.forEach((w, i) => w.classList.toggle("on", s.p * 1.25 > i / wordEls.length));
  if (s.el.classList.contains("open")) title.classList.toggle("off", s.p > .16);
  if (s.el.classList.contains("day")) {
    const n = clamp(Math.floor(s.p * 4), 0, 3);
    if (n !== act) { act = n; [reel, acts].forEach(a => a.forEach((e, i) => e.classList.toggle("on", i === n))); }
  }
}
const lights = $$(".light");
function frame(t) {
  const vh = innerHeight;
  for (const s of scenes) {
    if (!s.on) continue;
    const r = s.el.getBoundingClientRect();
    s.to = clamp(-r.top / (r.height - vh));
    const n = s.p < 0 || calm ? s.to : Math.abs(s.to - s.p) < .0004 ? s.to : s.p + (s.to - s.p) * .085;
    if (n !== s.p) { s.p = n; onScene(s); }
  }
  const y = scrollY; if (Math.abs(y - lastY) > 3) { up = y < lastY; lastY = y; }
  const pinned = scenes.some(s => { const r = s.el.getBoundingClientRect(); return r.top <= 0 && r.bottom >= vh; });
  bar.classList.toggle("on", y > vh * 1.4 && !end.on && (pinned || up));
  bar.classList.toggle("dark", lights.some(l => { const r = l.getBoundingClientRect(); return r.top < 40 && r.bottom > 40; }));
  if (scenes[0].on) hero?.draw(t, clamp((scenes[0].p - .07) / .55));
  if (end.on) finale?.draw(t, 0);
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
const hero = new Velvet($("#velvet"), 8.5), finale = new Velvet($("#velvet2"), 8.5), end = { on: false };
new IntersectionObserver(([e]) => end.on = e.isIntersecting).observe($("#end"));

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
  const inp = $("input", f), inDlg = dlg.contains(f);
  const go = name => {
    if (!wear(name)) return inp.focus();
    inp.blur(); if (inDlg) dlg.close();
    else glide(($(".open").offsetHeight - innerHeight) * .66, 5200);
  };
  f.addEventListener("submit", e => { e.preventDefault(); go(inp.value || (inDlg ? "" : brand)); });
  $(".chips", f).append(...["Zara", "Stradivarius", "Prada", "Gucci", "Dior"].map(n => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.onclick = () => { inp.value = n; go(n); }; return b;
  }));
});
$("#change").onclick = () => { $("#b2").value = ""; dlg.showModal(); };
$("#close").onclick = () => dlg.close();
$("#names").append(...Object.keys(BRANDS).map(n => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.onclick = () => wear(n); return b; }));

const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
$$(".rise").forEach(e => io.observe(e));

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
  "Joi Ito",
  "https://www.flickr.com/photos/joi/925840318",
  "Coffee"
 ],
 [
  "Jonathan Day",
  "https://www.flickr.com/photos/wedding-photography-by-jonathan-day/3532885155",
  "Swallows Oast Wedding Venue - 21"
 ],
 [
  "Jason Hargrove",
  "https://www.flickr.com/photos/salty_soul/17061999807",
  "Street Fashion, Style and Life – April 20 to 26 "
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
function layout() { fit(); cover(); if (innerWidth !== lastW) { lastW = innerWidth; hero.size(); finale.size(); } }
addEventListener("resize", layout);
let saved; try { saved = sessionStorage.getItem("brand"); } catch {}
wear(saved || "Zara"); layout();
document.fonts?.ready.then(() => { fit(); sides(); });
document.fonts?.load("20px 'Tenor Sans'", "Аa").then(() => { fit(); sides(); });
requestAnimationFrame(frame);
