// Фотографии: Open Images / Flickr, лицензия CC BY 2.0. Кадрированы, вырезаны из фона, часть перекрашена.
const CREDITS = [
 [
  "Dominic Alves",
  "https://www.flickr.com/photos/dominicspics/5947553977",
  "Shoes from Iᴍ Mᴇ Nᴏᴛ Yᴏᴜ - Brighton Japan Festiv…"
 ],
 [
  "LBJ Foundation",
  "https://www.flickr.com/photos/lbjlibrarynow/16429593721",
  "DIG13707-008"
 ],
 [
  "Maegan Tintari",
  "https://www.flickr.com/photos/lovemaegan/5507823885",
  "Leopard Print Stilettos"
 ],
 [
  "SPERA.de Designerschuhe, Taschen und Accessoires",
  "https://www.flickr.com/photos/spera-designerschuhe/16367978806",
  "Stuart Weitzman Daisy High Heel Pumps Lackleder …"
 ],
 [
  "Wicker Paradise",
  "https://www.flickr.com/photos/wicker-furniture/8415303991",
  "Vintage 1960s Purse Red Wicker Coated Rattan Han…"
 ],
 [
  "Maegan Tintari",
  "https://www.flickr.com/photos/lovemaegan/6747575877",
  "gold accessories - old hollywood glam + 70's glam"
 ],
 [
  "stellahyc910",
  "https://www.flickr.com/photos/stellahyc/9742024002",
  "DSC08539"
 ],
 [
  "Vic Handa",
  "https://www.flickr.com/photos/43238683@N07/4408059728",
  "Amour fashion show Toronto"
 ],
 [
  "basibanget",
  "https://www.flickr.com/photos/basibanget/21462381105",
  "Joyful"
 ],
 [
  "Michelle",
  "https://www.flickr.com/photos/keykalou/9118521392",
  "Green Tote"
 ],
 [
  "See-ming Lee",
  "https://www.flickr.com/photos/seeminglee/9171457613",
  "Vincent Lam (LAM Chong Yu): Tonatiuh: Look 1 / P…"
 ],
 [
  "Public.Resource.Org",
  "https://www.flickr.com/photos/publicresourceorg/493837817",
  "First Ladies Gowns"
 ],
 [
  "digboston",
  "https://www.flickr.com/photos/weeklydig/8048412196",
  "Sam Mendoza | BOSTON FASHION WEEK 2012"
 ],
 [
  "Maegan Tintari",
  "https://www.flickr.com/photos/lovemaegan/6324079735",
  "I do love the holiday season but I'm already mis…"
 ],
 [
  "Jason Hargrove",
  "https://www.flickr.com/photos/salty_soul/6821006356",
  "Tamara Taylor wearing Mark Belford – Heart and S…"
 ],
 [
  "la riviere",
  "https://www.flickr.com/photos/la_riviere/2617436899",
  "schaar"
 ],
 [
  "digboston",
  "https://www.flickr.com/photos/weeklydig/8047214867",
  "Luke Aaron | BOSTON FASHION WEEK 2012"
 ],
 [
  "wonderferret",
  "https://www.flickr.com/photos/wonderferret/277155429",
  "Breakfast"
 ],
 [
  "Spreadshirt",
  "https://www.flickr.com/photos/spreadshirt/3877488404",
  "Jersey AA Scarf"
 ],
 [
  "Dũng Hoàng Quốc",
  "https://www.flickr.com/photos/nidliza/8413743364",
  "Chanel-velvet-43"
 ]
];

// tier выбирает условные цены: m = масс-маркет, l = люкс
const BRANDS = [
  ["Zara","m","--s:9vw;font-family:var(--d)",-3],["Prada","l","--s:5vw;font-family:'Old Standard TT';font-weight:700;background:#151314;color:#fff",2],
  ["Stradivarius","m","--s:4.6vw;font-family:var(--h);background:#85ced1",-2],["Gucci","l","--s:7vw;font-family:'Yeseva One'",3],
  ["Dior","l","--s:8vw;font-family:'Old Standard TT';font-style:italic;background:#ff3d86",-4],["Massimo Dutti","m","--s:4vw;font-family:var(--c);font-weight:900;text-transform:uppercase",2],
  ["Cartier","l","--s:5.4vw;font-family:'Old Standard TT';font-style:italic",-2],["Loewe","l","--s:6vw;font-family:var(--d);text-transform:uppercase;background:#4a2170;color:#fff",3],
  ["Saint Laurent","l","--s:6.4vw;font-family:var(--c);font-weight:600;text-transform:uppercase;background:#151314;color:#fff",-1],["Miu Miu","l","--s:4.6vw;font-family:'Rubik Mono One';font-size:clamp(24px,4vw,60px);background:#85ced1",3],
  ["Bottega Veneta","l","--s:3.6vw;font-family:'Unbounded';font-weight:300",-2],["Mango","m","--s:7vw;font-family:var(--c);font-weight:900;text-transform:uppercase",2],
  ["Jacquemus","l","--s:4vw;font-family:'Unbounded';font-weight:800;background:#ff3d86",-3],["Chanel","l","--s:5vw;font-family:'Golos Text';font-weight:700;text-transform:uppercase",1]
];
const PRICE = {
  m:{bracelet:"9 990 ₸",necklace:"14 990 ₸",watch:"39 990 ₸",bag:"29 990 ₸"},
  l:{bracelet:"390 000 ₸",necklace:"720 000 ₸",watch:"1 900 000 ₸",bag:"1 450 000 ₸"}
};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

let worn = false, onCover = true;
const pill = () => $("#mini").hidden = !worn || onCover;

function strings() {
  for (const box of $$("[data-shots]")) {
    const o = box.getBoundingClientRect(), svg = $(".str", box);
    svg.replaceChildren(...$$(".tag", box).map(t => {
      const p = $(t.dataset.pin, box).getBoundingClientRect();
      const x1 = p.x + p.width / 2 - o.x, y1 = p.y + p.height / 2 - o.y;
      const x2 = t.offsetLeft + t.offsetWidth / 2, y2 = t.offsetTop + 17;
      const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
      const sag = Math.min(70, Math.abs(x2 - x1) * .25);
      el.setAttribute("d", `M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + sag - Math.abs(y1 - y2) * .4} ${x2} ${y2}`);
      return el;
    }));
  }
}
function fitWide() {
  const el = $("[data-fitw]"); el.style.fontSize = "100px"; el.style.display = "inline-block";
  const w = el.offsetWidth; el.style.display = "";
  el.style.fontSize = Math.min(innerWidth * .94 / w * 100, innerWidth * .36) + "px";
}
function wear(name, tier, moved) {
  name = name.trim(); if (!name) return;
  $$("[data-brand]").forEach(e => { e.textContent = name; e.classList.toggle("long", name.length > 8); });
  $$("[data-price]").forEach(e => e.textContent = tier ? PRICE[tier][e.dataset.price] : "ваша цена");
  $$("#chips button,#clips button").forEach(b => b.setAttribute("aria-pressed", b.dataset.n === name));
  fitWide(); strings();
  if (moved) {
    worn = true; pill();
    document.body.classList.remove("swing"); void document.body.offsetWidth; document.body.classList.add("swing");
    try { sessionStorage.setItem("brand", JSON.stringify([name, tier])); } catch {}
  }
}
const known = n => BRANDS.find(b => b[0].toLowerCase() === n.trim().toLowerCase());
function mk(b, wall) {
  const el = document.createElement("button"); el.type = "button"; el.textContent = b[0]; el.dataset.n = b[0];
  if (wall) { el.style.cssText = b[2]; el.style.rotate = b[3] + "deg"; }
  el.onclick = () => { $("#brand").value = b[0]; wear(b[0], b[1], true); };
  return el;
}
$("#chips").append(...["Zara","Stradivarius","Prada","Gucci","Dior"].map(n => mk(known(n))));
$("#clips").append(...BRANDS.map(b => mk(b, true)));
$("#fit").addEventListener("submit", e => {
  e.preventDefault(); const v = $("#brand").value, k = known(v);
  k ? wear(k[0], k[1], true) : wear(v, null, true); $("#brand").blur();
});
$("#brand").addEventListener("input", e => { const v = e.target.value, k = known(v); if (v.trim()) k ? wear(k[0], k[1]) : wear(v, null); });

const rail = $("#rail"), step = d => rail.scrollBy({ left: d * ($(".ep").offsetWidth + 18), behavior: "smooth" });
$("#prev").onclick = () => step(-1); $("#next").onclick = () => step(1);
rail.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); step(e.key === "ArrowRight" ? 1 : -1); } });

$$("h1 i").forEach((l, i) => l.style.animationDelay = i * 45 + "ms");
$("#credits").append(...CREDITS.map(([a, u, t]) => {
  const p = document.createElement("p"), l = document.createElement("a");
  l.href = u; l.textContent = t || "Фото"; p.append(a + ", ", l); return p;
}), Object.assign(document.createElement("p"), { innerHTML: '<a href="https://creativecommons.org/licenses/by/2.0/">Лицензия CC BY 2.0</a>. Снимки кадрированы, вырезаны из фона, сумка перекрашена.' }));

let start = ["Zara", "m"], saved = false;
try { const s = JSON.parse(sessionStorage.getItem("brand")); if (s && typeof s[0] === "string") { start = [s[0].slice(0, 18), PRICE[s[1]] ? s[1] : null]; saved = true; } } catch {}
wear(...start); worn = saved;
new IntersectionObserver(([e]) => { onCover = e.isIntersecting; pill(); }, { threshold: .15 }).observe($("#cover"));
const again = () => { fitWide(); strings(); };
addEventListener("resize", again); addEventListener("load", again); document.fonts?.ready.then(again);
