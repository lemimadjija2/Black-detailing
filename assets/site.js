(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, map = (p, a, b) => clamp((p - a) / (b - a)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
document.documentElement.classList.add('js');

/* ---------- podaci: cene i paketi ---------- */
const PHONE = '381621477889', MAIL = 'office@blackdetailing.rs';   // broj za WhatsApp i adresa za upite
const SIZES = ['S', 'M', 'L', 'XL'];
const base = ['Priprema za poliranje i detaljno pranje', 'Detaljno pranje potkrila', 'Poliranje izduva', 'Korekcija sitnih oštećenja originalnom bojom'];
const poli = 'Višeslojno poliranje: karoserija, farovi i stop svetla', motor = 'Detailing motornog prostora', felne = 'Detailing felni bez skidanja';
const intr = ['Dezinfekcija klime', 'Ozonacija prostora', 'Mašinsko sušenje', 'Spoljno premium pranje gratis'];
const PACKS = {
  ext: [
    {n: 'Light', c: [200, 250, 300, 350], d: 'Poliranje i brza keramika koja traje par meseci.', l: [...base, felne, poli, 'Brza keramika, trajnost par meseci']},
    {n: 'White', c: [330, 380, 420, 480], d: 'Poliranje, motorni prostor i keramička zaštita do 1 godine.', l: [...base, motor, felne, poli, 'Keramička zaštita do 1 godine: karoserija, farovi i stop svetla']},
    {n: 'Red', c: [450, 500, 550, 650], d: 'Keramička zaštita do 3 godine, uključujući sva stakla.', l: [...base, motor, felne, poli, 'Keramička zaštita do 3 godine', 'Keramička zaštita svih stakala']},
    {n: 'Black', c: [750, 900, 1050, 1200], top: 1, d: 'Sve što radimo na jednom autu. Keramika 5 godina, felne sa demontažom i PPF na farovima.', l: [...base, motor, 'Detailing felni sa demontažom', 'Višeslojno poliranje: karoserija, farovi, stop svetla i unutrašnji pragovi', 'Brušenje i poliranje farova', 'Keramička zaštita 5 godina', 'Keramička zaštita svih stakala', 'Keramička zaštita felni i potkrila', 'Keramička zaštita spoljnih plastika', 'Keramička zaštita kože, plastike i sjajnih delova u enterijeru', 'PPF zaštita farova, 7 godina garancije, zatamnjenje 0, 30, 50 ili 80%', 'Poliranje navigacije']}
  ],
  int: [
    {n: 'Light enterijer', c: [130, 140, 160, 180], d: 'Detailing enterijera bez vađenja sedišta.', l: intr},
    {n: 'Full enterijer', c: [160, 180, 200, 250], top: 1, d: 'Detailing enterijera sa vađenjem sedišta, do poslednjeg ugla.', l: intr}
  ]
};
let part = 'ext', size = 1;
const euro = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.') + '\u00a0€';   // broj i znak evra ostaju u istom redu
const packs = $('#packs'), paket = $('#paket');
function drawPacks() {
  packs.innerHTML = PACKS[part].map((p, i) => `<article class="pack${p.top ? ' top' : ''}"><div class="pack-top"><h3>${p.n}</h3><span class="cost sw">${euro(p.c[size])}</span></div><p>${p.d}</p><div class="pack-act"><details><summary>Šta je uključeno</summary><ul>${p.l.map(x => `<li>${x}</li>`).join('')}</ul></details><a class="btn btn-s${p.top ? '' : ' ghost'}" href="#zakazivanje" data-pick="${part}-${i}">Zakažite ${p.n}</a></div></article>`).join('');
}
function drawPrices() { $$('.cost', packs).forEach((el, i) => { el.textContent = euro(PACKS[part][i].c[size]); el.classList.remove('sw'); void el.offsetWidth; el.classList.add('sw'); }); }
function drawSelect(v) {
  const keep = v || paket.value || 'savet';
  const grp = (k, t) => `<optgroup label="${t}">${PACKS[k].map((p, i) => `<option value="${k}-${i}">${p.n}, veličina ${SIZES[size]}, ${euro(p.c[size])}</option>`).join('')}</optgroup>`;
  paket.innerHTML = '<option value="savet">Treba mi savet oko izbora</option>' + grp('ext', 'Spolja') + grp('int', 'Unutra') + '<optgroup label="Ostalo"><option value="dodatno">Dodatna usluga (farovi, felne, klešta)</option><option value="stakla">Zatamnjivanje stakala</option></optgroup>';
  paket.value = keep;
}
const press = (all, on) => all.forEach(b => b.setAttribute('aria-pressed', b === on));
$$('[data-part]').forEach(b => b.onclick = () => { part = b.dataset.part; press($$('[data-part]'), b); drawPacks(); car.classList.toggle('in', part === 'int'); });
$$('[data-size]').forEach(b => b.onclick = () => { size = +b.dataset.size; press($$('[data-size]'), b); drawPrices(); drawSelect(); $('#fits').innerHTML = `npr. <b class="sw">${FITS[size]}</b>`; turnInto(CARS[size]); });
packs.addEventListener('click', e => { const a = e.target.closest('[data-pick]'); if (a) drawSelect(a.dataset.pick); });
drawPacks(); drawSelect();

/* ---------- silueta vozila: crtež se pretapa iz veličine u veličinu ----------
   Pogled sa strane u centimetrima, x od nosa unazad, y od poda naviše. Sva četiri vozila imaju isti broj tačaka, pa se
   bilo koja dva mogu pomešati. r i w točkovi, o obris, g stakla, p stubovi, d vrata, s bočna linija, f far, t stop svetlo,
   q krovni nosači; u je 1 samo za terenca, pa se nosači i zaštita oko točkova pojave tek uz XL. */
const FITS = ['Golf, Polo, A3', 'Octavia, C-klasa, 3er', 'Passat, A6, E-klasa', 'X5, GLE, Q7'];   // primeri ispod dugmića
const CARS = [
  {len: 420, r: 31.5, w: [84, 344], sill: 19,
    o: [15, 20, 6, 21, 1, 30, 1, 46, 1, 59, 3, 69, 14, 76, 42, 88, 80, 95, 110, 99, 134, 116, 162, 134, 188, 141, 206, 146, 232, 148, 258, 147, 298, 146, 332, 142, 364, 135, 380, 125, 394, 110, 404, 97, 408, 91, 412, 86, 414, 80, 418, 72, 420, 62, 420, 52, 420, 38, 416, 26, 406, 22],
    g: [128, 101, 146, 115, 168, 130, 191, 135.5, 222, 142.5, 272, 141.5, 312, 135.5, 320, 127, 328, 116, 334, 106, 285, 104, 194, 102, 128, 101],
    p: [238, 233, 300, 320], d: [133, 128, 135, 236, 332, 322], s: [38, 82, 120, 91, 290, 95, 398, 92], f: [5.2, 66, 46, 82, 30, 70, 7, 59], t: [409.5, 87.5, 382, 94, 396, 86, 414.8, 77.5], m: [140, 106], h: [211, 304, 95], q: [190, 141.5, 198, 143.5, 232, 148, 290, 147.5, 328, 142.5, 334, 141.5], u: 0},
  {len: 466, r: 33, w: [80, 362], sill: 18,
    o: [13, 19, 4, 20, 0, 32, 0, 48, 0, 59, 2, 67, 12, 73, 44, 86, 90, 93, 128, 97, 152, 112, 182, 131, 210, 138, 228, 142.5, 250, 144.5, 272, 143.5, 300, 142.5, 324, 139, 344, 131.5, 366, 122, 388, 110, 407, 106.5, 422, 105, 438, 104.5, 453, 102.5, 461, 92, 466, 76, 466, 60, 466, 44, 462, 28, 450, 23],
    g: [146, 99, 166, 111, 190, 127, 213, 132.5, 244, 139.5, 290, 139, 321, 132.5, 341, 126, 360, 114, 374, 106.5, 310, 104, 220, 101, 146, 99],
    p: [266, 260, 318, 342], d: [151, 145, 151, 263, 358, 346], s: [38, 79, 130, 89, 320, 94, 446, 92], f: [3, 62, 48, 79, 30, 67, 5, 55], t: [454, 98, 418, 100, 434, 93, 462, 85], m: [158, 104], h: [238, 332, 93], q: [212, 138.5, 220, 140.5, 250, 144.5, 290, 143, 318, 139.5, 324, 139], u: 0},
  {len: 502, r: 34, w: [86, 386], sill: 18,
    o: [14, 19, 4, 20, 0, 33, 0, 50, 0, 62, 2, 70, 13, 76, 50, 90, 106, 96, 150, 100, 176, 115, 208, 134, 238, 141, 258, 146, 282, 148, 306, 147, 338, 146, 362, 142.5, 384, 134.5, 406, 125, 428, 112.5, 448, 108.5, 464, 107, 477, 106.5, 490, 105, 497, 94, 502, 78, 502, 62, 502, 45, 498, 28, 485, 23],
    g: [169, 102, 192, 115, 216, 130, 242, 135.5, 276, 143, 326, 142.5, 360, 135.5, 381, 129, 400, 117, 414, 109, 344, 106, 249, 104, 169, 102],
    p: [297, 291, 356, 381], d: [174, 167, 173, 294, 396, 383], s: [42, 82, 150, 93, 350, 97, 484, 94], f: [3, 65, 52, 82, 33, 70, 5, 58], t: [491, 100, 450, 102, 468, 95, 498, 87], m: [181, 107], h: [268, 370, 96], q: [240, 141.5, 248, 143.5, 278, 148, 330, 146.5, 356, 143.2, 362, 142.5], u: 0},
  {len: 494, r: 40.5, w: [90, 386], sill: 32,
    o: [16, 34, 6, 35, 1, 48, 1, 68, 1, 86, 2, 99, 12, 107, 40, 117, 86, 123, 122, 127, 144, 143, 168, 161, 194, 170, 214, 176.5, 248, 179, 282, 178.5, 342, 178, 404, 175.5, 456, 169, 464, 154, 471, 139, 476, 125, 479, 117, 482, 110, 485, 102, 491, 91, 494, 80, 494, 68, 494, 54, 490, 43, 478, 38],
    g: [140, 129, 158, 143, 177, 158, 200, 164, 240, 173, 350, 172.5, 424, 166, 433, 155, 441, 144, 446, 135, 350, 133, 228, 131, 140, 129],
    p: [258, 254, 352, 364], d: [146, 140, 150, 257, 382, 372], s: [38, 111, 130, 118, 345, 122, 480, 117], f: [4.4, 95, 50, 112, 32, 100, 3.6, 87], t: [481.8, 109, 446, 116, 462, 108, 486.8, 97.5], m: [151, 135], h: [232, 342, 121], q: [204, 173, 216, 180.6, 262, 183.4, 352, 182.6, 430, 175.6, 442, 171.3], u: 1}
];
function outline(c) {   // tačke vozila u putanje; crtež je širok 516, nos je uvek uz levu ivicu, pod je na 194
  const X = x => +(2 + x).toFixed(1), Y = y => +(194 - y).toFixed(1), P = (x, y) => X(x) + ' ' + Y(y), s = c.sill + 7 + 5 * c.u;
  const curve = (a, i, n) => { let d = ''; for (; n--; i += 6) d += `C${P(a[i], a[i + 1])} ${P(a[i + 2], a[i + 3])} ${P(a[i + 4], a[i + 5])}`; return d; };
  const R = c.r + 4.5, K = R * .5523, arch = x => `L${P(x + R, c.sill)}C${P(x + R, c.r + K)} ${P(x + K, c.r + R)} ${P(x, c.r + R)}C${P(x - K, c.r + R)} ${P(x - R, c.r + K)} ${P(x - R, c.sill)}`;
  const A = R + 7 * c.u, B = A * .5523, trim = x => `M${P(x - A, s)}C${P(x - A, c.r + B)} ${P(x - B, c.r + A)} ${P(x, c.r + A)}C${P(x + B, c.r + A)} ${P(x + A, c.r + B)} ${P(x + A, s)}`, q = c.q;
  const on = (i, x) => {   // tačka na ivici stakla tačno iznad ili ispod mesta x, da stubovi uvek dodiruju krov i bok
    const z = (t, n) => (1 - t) ** 3 * c.g[i + n] + 3 * (1 - t) ** 2 * t * c.g[i + 2 + n] + 3 * (1 - t) * t * t * c.g[i + 4 + n] + t ** 3 * c.g[i + 6 + n];
    let a = 0, b = 1; for (let k = 0; k < 14; k++) { const m = (a + b) / 2; (z(m, 0) < x) === (c.g[i + 6] > c.g[i]) ? a = m : b = m; } return P(z(a, 0), z(a, 1));
  };
  const [wf, wr] = c.w, [b1, b2, c1, c2] = c.p, [d0, d1, d2, d3, d4, d5] = c.d, four = a => `M${P(a[0], a[1])}L${P(a[2], a[3])}L${P(a[4], a[5])}L${P(a[6], a[7])}Z`, glass = `M${P(c.g[0], c.g[1])}${curve(c.g, 2, 4)}Z`, roof = `M${P(c.o[12], c.o[13])}${curve(c.o, 14, 6)}`;
  return {
    body: `M${P(c.o[0], c.o[1])}${curve(c.o, 2, 10)}${arch(wr)}${arch(wf)}Z`, side: `M${P(c.s[0], c.s[1])}${curve(c.s, 2, 1)}`, glass, cabin: glass, roof, h1: roof, h2: roof, h3: roof, g1: roof, g2: roof, run: roof,
    lines: `M${on(6, b1)}L${on(18, b2)}M${on(6, c1)}L${on(18, c2)}M${on(18, d0)}C${P(d1, 80)} ${P(d1, 50)} ${P(d2, s)}M${on(18, b2)}C${P(b2 + 2, 80)} ${P(d3, 50)} ${P(d3, s)}M${on(18, d4)}C${P(d4, c.g[23] - 14)} ${P(d5, c.r + R * 1.5)} ${P(wr - R * .74, c.r + R * .7)}M${P(wf + R + 6, s)}L${P(wr - R - 6, s)}`,
    grip: `M${P(c.h[0], c.h[2])}h13M${P(c.h[1], c.h[2] + .6)}h13`, tail: four(c.t), lamp: four(c.f), mirror: `M${P(c.m[0], c.m[1])}c-1 -6 5 -9 12 -8c5 1 6 6 3 8z`,
    trim: trim(wf) + trim(wr), rail: `M${P(q[0], q[1])}L${P(q[2], q[3])}C${P(q[4], q[5])} ${P(q[6], q[7])} ${P(q[8], q[9])}L${P(q[10], q[11])}`,
    flare: `translate(${X(c.f[0] + 12)} ${Y(c.f[1] + 3)})`,
    span: `M${X(0)} 204H${X(c.len)}`, tick: `M${X(0)} 200v8M${X(c.len)} 200v8`,
    wheels: c.w.map(x => `translate(${X(x)} ${Y(c.r)}) scale(${(c.r / 33).toFixed(3)}) rotate(${(x / c.r * 57.3).toFixed(1)})`)
  };
}
const car = $('#car'), stop = (o, c, a = 1) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`, across = 'gradientUnits="userSpaceOnUse" y1="0" y2="0"';
const spokes = [0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a})" d="M-.9 -6.6L-1.8 -23M.9 -6.6L1.8 -23"/>`).join('');
const paint = {body: 'fill:url(#cPaint)', cabin: 'fill:url(#cCabin)', roof: 'stroke:url(#cLight)', h1: 'stroke:url(#cLight)', h2: 'stroke:url(#cLight)', h3: 'stroke:url(#cLight)'}, line = n => `<path class="c-${n}" style="${paint[n] || ''}"/>`;   // prelazi boja stoje u crtežu, ne u CSS fajlu, zbog Safarija
car.innerHTML = `<svg viewBox="0 0 516 212"><defs><linearGradient id="cPaint" x1="0" y1="0" x2="0" y2="1">${stop(0, '#2a2521') + stop(.45, '#171412') + stop(1, '#0b0a09')}</linearGradient><linearGradient id="cCabin" x1="0" y1="0" x2="0" y2="1">${stop(0, '#ffb450', .1) + stop(1, '#ffb450', .5)}</linearGradient><linearGradient id="cLight" ${across} x1="-10" x2="490">${stop(0, '#ffb450', 0) + stop(.3, '#ffb450') + stop(.52, '#ffe2b4') + stop(.78, '#ffb450') + stop(1, '#ffb450', 0)}</linearGradient><radialGradient id="cFlare">${stop(0, '#ffb450', .42) + stop(.35, '#ffb450', .14) + stop(1, '#ffb450', 0)}</radialGradient><linearGradient id="cFloor" ${across} x1="0" x2="516">${stop(0, '#f4f0e9', .28) + stop(.75, '#f4f0e9', .28) + stop(1, '#f4f0e9', 0)}</linearGradient></defs><path class="c-floor" style="stroke:url(#cFloor)" d="M0 194H516"/>${['body', 'side', 'glass', 'cabin', 'lines', 'grip', 'tail', 'lamp', 'mirror', 'trim', 'rail'].map(line).join('')}${`<g class="c-wheel"><circle class="c-tyre" r="33"/><circle r="24.4"/>${spokes}<circle r="5"/></g>`.repeat(2)}${['h1', 'h2', 'h3', 'roof', 'g1', 'g2', 'run', 'span', 'tick'].map(line).join('')}<circle class="c-flare" style="fill:url(#cFlare)" r="42"/></svg>`;
const strokes = $$('path[class]:not(.c-floor)', car).map(el => [el, el.getAttribute('class').slice(2)]), wheels = $$('.c-wheel', car);
const suv = $$('.c-trim,.c-rail', car), flare = $('.c-flare', car);
const blend = (a, b, k) => typeof a === 'number' ? mix(a, b, k) : Array.isArray(a) ? a.map((v, i) => blend(v, b[i], k)) : Object.fromEntries(Object.keys(a).map(n => [n, blend(a[n], b[n], k)]));
let shape, morph = 0;
function putCar(c) { shape = c; const d = outline(c); strokes.forEach(([el, n]) => el.setAttribute('d', d[n])); wheels.forEach((el, i) => el.setAttribute('transform', d.wheels[i])); suv.forEach(el => el.style.opacity = c.u); flare.setAttribute('transform', d.flare); }
function flash() { if (!still.matches) $$('.c-g1,.c-g2,.c-run', car).forEach(el => el.animate([{strokeDashoffset: 90, opacity: 1}, {strokeDashoffset: -600, opacity: 1}], {duration: 1000, easing: 'cubic-bezier(.65,0,.35,1)'})); }   // svetlo pređe preko krova, kao u uvodnom filmu
function turnInto(to) {
  cancelAnimationFrame(morph); if (still.matches) return putCar(to);
  const from = shape, t0 = performance.now(), run = t => { const k = clamp((t - t0) / 700); putCar(k < 1 ? blend(from, to, ease(k)) : to); if (k < 1) morph = requestAnimationFrame(run); };
  morph = requestAnimationFrame(run); flash();
}
putCar(CARS[size]);

/* ---------- pre / posle ---------- */
const BA = {far: ['Far pre poliranja, zamućen i požuteo', 'Isti far posle poliranja, potpuno providan', 'Brušenje i poliranje farova: 60\u00a0do\u00a0100\u00a0€.'], motor: ['Motorni prostor pre, prašina i masnoća', 'Isti motorni prostor posle detailinga', 'Detailing motornog prostora: 40\u00a0do\u00a060\u00a0€.'], klesta: ['Kočiona klešta pre farbanja, korozija', 'Ista klešta posle farbanja u srebrno', 'Farbanje kočionih klešta: pozovite za cenu.']};
const slider = $('#slider'), range = $('#baRange');
const setX = v => slider.style.setProperty('--x', v + '%');
range.addEventListener('input', () => { stopDemo(); setX(range.value); });
$$('[data-ba]').forEach(b => b.onclick = () => {
  const k = b.dataset.ba; press($$('[data-ba]'), b);
  $('#baPre').src = `assets/img/pp-${k}-pre.webp`; $('#baPosle').src = `assets/img/pp-${k}-posle.webp`;
  [$('#baPre').alt, $('#baPosle').alt, $('#baNote').textContent] = BA[k]; demo();
});
let demoId = 0; const stopDemo = () => { cancelAnimationFrame(demoId); demoId = 0; };
const still = matchMedia('(prefers-reduced-motion: reduce)');
function demo() {   // svetlo jednom pređe preko slike i stane na sredini
  stopDemo(); if (still.matches) { setX(50); range.value = 50; return; }
  const t0 = performance.now(), run = t => { const k = clamp((t - t0) / 2200), x = k < .55 ? mix(96, 14, ease(k / .55)) : mix(14, 50, ease((k - .55) / .45)); setX(x); range.value = x; demoId = k < 1 ? requestAnimationFrame(run) : 0; };
  demoId = requestAnimationFrame(run);
}

/* ---------- galerija ---------- */
const SHOTS = [['g-napred', 'eksterijer', 'Mercedes G klasa Brabus', 1440, 1080], ['gle-napred', 'eksterijer', 'Mercedes GLE Brabus', 2000, 1500], ['enterijer-maybach', 'enterijer', 'Mercedes V klasa, narandžasta koža', 1440, 1080], ['bmw-napred', 'eksterijer', 'BMW M340i', 1440, 1440], ['far-audi', 'detalji', 'Audi, zaštićen far', 1500, 2000], ['klesta-plava', 'detalji', 'Farbana kočiona klešta', 2000, 1500], ['enterijer-g-konzola', 'enterijer', 'Mercedes G klasa, centralna konzola', 1440, 1080], ['panamera', 'eksterijer', 'Porsche Panamera', 2000, 1500], ['motor-bmw', 'motor', 'BMW, motorni prostor', 1440, 1440], ['g-pozadi', 'eksterijer', 'Mercedes G klasa Brabus', 1440, 1080], ['enterijer-bmw', 'enterijer', 'BMW serije 3, enterijer', 1440, 1080], ['g-mat', 'eksterijer', 'Mercedes G klasa, mat lak', 2000, 1500], ['bmw-pozadi', 'eksterijer', 'BMW M340i', 1440, 1440], ['motor-jaguar', 'motor', 'Jaguar, motorni prostor', 1440, 1477], ['enterijer-g-volan', 'enterijer', 'Mercedes G klasa, crveni enterijer', 1440, 1080], ['klesta-srebrna', 'detalji', 'Farbana kočiona klešta', 2000, 1500], ['gle-pozadi', 'eksterijer', 'Mercedes GLE Brabus', 2000, 1500], ['far-superb', 'detalji', 'Farovi u obradi', 1440, 1085], ['e-klasa', 'eksterijer', 'Mercedes E klasa', 1170, 883]];
const grid = $('#grid'), box = $('#box'); let shown = SHOTS, at = 0;
function drawGrid(f) {
  shown = f === 'sve' ? SHOTS : SHOTS.filter(s => s[1] === f);
  grid.innerHTML = shown.map((s, i) => `<button type="button" data-i="${i}" aria-label="Uvećaj: ${s[2]}"><img src="assets/img/${s[0]}-s.webp" width="${s[3]}" height="${s[4]}" alt="${s[2]}" loading="lazy" decoding="async"></button>`).join('');
}
$$('[data-f]').forEach(b => b.onclick = () => { press($$('[data-f]'), b); drawGrid(b.dataset.f); });
drawGrid('sve');
const show = i => { at = (i + shown.length) % shown.length; const s = shown[at]; $('img', box).src = `assets/img/${s[0]}.webp`; $('img', box).alt = s[2]; $('p', box).textContent = s[2]; };
grid.onclick = e => { const b = e.target.closest('button'); if (b) { show(+b.dataset.i); box.showModal(); } };
$('.x', box).onclick = () => box.close(); $('.pv', box).onclick = () => show(at - 1); $('.nx', box).onclick = () => show(at + 1);
box.onclick = e => { if (e.target === box) box.close(); };
box.onkeydown = e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); };
let tx = 0; box.addEventListener('touchstart', e => tx = e.touches[0].clientX, {passive: true}); box.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) show(at + (d < 0 ? 1 : -1)); });

/* ---------- zakazivanje: poruka se pravi ovde, šalje je posetilac ---------- */
const form = $('#form');
form.addEventListener('submit', e => {
  e.preventDefault();
  const bad = ['ime', 'auto'].map(n => form.elements[n]).filter(i => { const no = !i.value.trim(); i.setAttribute('aria-invalid', no); return no; });
  if (bad.length) { $('#err').textContent = bad.length > 1 ? 'Upišite ime, marku i model.' : bad[0].name === 'ime' ? 'Upišite ime.' : 'Upišite marku i model.'; bad[0].focus(); return; }
  $('#err').textContent = '';
  const f = form.elements, msg = [`Zdravo, zovem se ${f.ime.value.trim()}.`, `Vozilo: ${f.auto.value.trim()}`, `Zanima me: ${paket.selectedOptions[0].textContent}`, f.termin.value.trim() && `Željeni termin: ${f.termin.value.trim()}`].filter(Boolean).join('\n').replace(/\u00a0/g, ' ');
  if (e.submitter && e.submitter.dataset.via === 'mail') location.href = `mailto:${MAIL}?subject=${encodeURIComponent('Zakazivanje termina')}&body=${encodeURIComponent(msg)}`;
  else window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  $('#fine').textContent = 'Poruka je spremna u vašoj aplikaciji. Ostaje samo da je pošaljete.';
});
form.addEventListener('input', e => { if (e.target.value.trim()) e.target.removeAttribute('aria-invalid'); });

/* ---------- pojavljivanje, proces, meni ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold: .18});
const once = (el, at, go) => new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); go(); } }, {threshold: at}).observe(el);
once(slider, .55, demo); once(car, .8, flash);
$$('.rv').forEach(el => io.observe(el));
const steps = $('#steps'), lis = $$('li', steps), nav = $('#nav'), dock = $('#dock'), hero = $('.hero'), book = $('.book'); let lastP = -1;
function page() {
  const vh = innerHeight, r = steps.getBoundingClientRect(), p = Math.round(clamp((vh * .82 - r.top) / (innerWidth > 900 ? vh * .5 : r.height)) * 500) / 500;
  if (p !== lastP) { lastP = p; steps.style.setProperty('--p', p); lis.forEach((l, i) => l.classList.toggle('lit', p > i / 4 + .02)); }
  const past = hero.getBoundingClientRect().bottom < vh * .9, bk = book.getBoundingClientRect();
  nav.classList.toggle('solid', hero.getBoundingClientRect().bottom < 80);
  const up = past && !(bk.top < vh * .7 && bk.bottom > vh * .3); dock.classList.toggle('up', up); nav.classList.toggle('docked', past);
}

/* ---------- FILM: skrol vodi kadrove ----------
   s0/a  mrak, linija svetla prelazi preko krova i haube, kamera prilazi
   b/m1  lampa se pali, u njenom krugu se vide ogrebotine
   m2    traka svetla prelazi preko laka i briše ih
   c/d   kamera se vraća na ceo auto, svetla se pale (s1 je završni kadar)
   Kadrove i brojeve pravi tools/black-frames.mjs. */
const F = window.BD_FRAMES, cv = $('#film'), g = cv.getContext('2d', {alpha: false}), BG = '8,7,6';
const root = document.documentElement, web = location.protocol.startsWith('http'), LAMP = [.612, .5];
const one = () => 1, zero = () => 0;
const S = [   // redosled: ključ, od kog do kog mesta na skrolu se vrti, i koliko je slika uvećana (0 ceo auto, 1 ceo ekran)
  {k: 's0', z: zero, cy: .52}, {k: 'a', p0: .015, p1: .25, z: t => ease(map(t, .35, 1)), cy: .52}, {k: 'b', p0: .205, p1: .345, z: one},
  {k: 'm1', z: one, m: 1}, {k: 'm2', z: one, m: 1},
  {k: 'c', p0: .62, p1: .785, z: one}, {k: 'd', p0: .735, p1: .91, z: t => .45 * (1 - ease(map(t, 0, .8)))}, {k: 's1', z: zero}
];
const J = [   // spojevi između njih
  {t: 'fade', p0: .012, p1: .03}, {t: 'bloom', p0: .2, p1: .268}, {t: 'fade', p0: .333, p1: .352}, {t: 'sweep', p0: .44, p1: .58, dir: 1, s: 1},
  {t: 'fade', p0: .615, p1: .634}, {t: 'sweep', p0: .73, p1: .79, dir: -1, s: 2.1}, {t: 'fade', p0: .9, p1: .915}
];
const INSTEAD = {a: 's0', b: 'm1', c: 'm2', d: 's1', m2: 'm1'};   // dok kadar ne stigne
const bands = $$('.band').map(el => ({el, a: +el.dataset.a, b: +el.dataset.b, op: -1, k: -1}));
$$('.band .line').forEach(l => {   // reči ulaze jedna po jedna
  let n = 0; const wrap = node => [...node.childNodes].forEach(c => {
    if (c.nodeType === 3) { const fr = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w.trim()) return fr.append(w); const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--t', (n++ * .11).toFixed(2)); s.textContent = w; fr.append(s); }); c.replaceWith(fr); } else wrap(c);
  }); wrap(l);
});
let W = 0, H = 0, dpr = 1, target = 0, cur = 0, raf = 0, last = 0, set = null, born = 0, snap = false, off = null, calmIm = null, drawn = false, endCy = .43;

/* slike: preuzete ostaju zapakovane, raspakuje se samo nekoliko oko trenutnog mesta */
const pics = {}, live = new Map(), pad = i => String(i).padStart(3, '0');
async function pull(key, src) {
  if (pics[key]) return; const s = pics[key] = {};
  try {
    if (web) { const r = await fetch(src); if (!r.ok) return; s.blob = await r.blob(); }
    else { const im = new Image(); await new Promise((y, n) => { im.onload = y; im.onerror = n; im.src = src; }); s.img = im; }
    s.ok = true; kick();
  } catch { /* taj kadar se preskače */ }
}
function want(key) {
  const s = pics[key]; if (!s || !s.ok || s.img) return;
  if (s.img2) { live.delete(key); live.set(key, s); return; }
  if (s.busy) return; s.busy = true;
  createImageBitmap(s.blob).then(b => {
    s.busy = false; s.img2 = b; live.set(key, s); const max = set === 'sm' ? 20 : 24;
    for (const [k, o] of live) { if (live.size <= max) break; if (k.length > 2) { o.img2.close(); o.img2 = null; live.delete(k); } }
    kick();
  }, () => { s.busy = false; s.ok = false; });
}
const has = key => { const s = pics[key]; return s ? s.img || s.img2 || null : null; };
const ready = k => !!(pics[k] && pics[k].ok);
function frameOf(s, p) {   // ključ koji treba raspakovati: tačan kadar, ili najbliži koji je već stigao
  if (!s.n) return ready(s.k) ? s.k : INSTEAD[s.k] || s.k;
  const i = Math.round(map(p, s.p0, s.p1) * (s.n - 1));
  for (let d = 0; d < s.n; d++) { if (ready(s.k + pad(i - d))) return s.k + pad(i - d); if (ready(s.k + pad(i + d))) return s.k + pad(i + d); }
  return INSTEAD[s.k];
}
function find(s, p) {   // tačan kadar, ili najbliži koji je spreman
  if (!s.n) return has(s.k) || (INSTEAD[s.k] && has(INSTEAD[s.k]));
  const i = Math.round(map(p, s.p0, s.p1) * (s.n - 1));
  let any = false; for (let d = 0; d < s.n; d++) for (const k of [s.k + pad(i - d), s.k + pad(i + d)]) { const im = has(k); if (im) return im; any = any || ready(k); }
  return any ? null : has(INSTEAD[s.k]);   // stigao je, samo još nije raspakovan: zadržava se prethodna slika
}
function at_(p) {   // koji kadar, ili koja dva u spoju, važe na ovom mestu
  let i = -1; while (i + 1 < J.length && p >= J[i + 1].p0) i++;
  if (i < 0) return [S[0]]; return p < J[i].p1 ? [S[i], S[i + 1], J[i], map(p, J[i].p0, J[i].p1)] : [S[i + 1]];
}
async function load() {
  const small = innerWidth < 800; set = small ? 'sm' : 'lg';
  const step = small ? F.smStep : 1, u = `assets/frames/${set}/`, list = [], seen = new Set();
  S.forEach(s => { if (F[s.k]) s.n = Math.ceil(F[s.k] / step); });
  await pull('s0', u + 's0.webp'); want('s0');
  await Promise.all(['m1', 'm2', 's1'].map(k => pull(k, u + k + '.webp')));
  for (const gap of [12, 5, 2, 1]) for (const s of S) if (s.n) for (let i = 0; i < s.n; i += gap) { const k = s.k + pad(i); if (!seen.has(k)) { seen.add(k); list.push(k); } }
  let n = 0, done = 0; const bar = $('#load');
  await Promise.all(Array.from({length: 8}, async () => { while (n < list.length) { const k = list[n++]; await pull(k, u + k + '.webp'); bar.style.setProperty('--l', (++done / list.length).toFixed(3)); } }));
  bar.classList.add('done');
}

function resize() {
  const w = cv.clientWidth, h = cv.clientHeight; if (!w || (w === W && h === H)) return;
  W = w; H = h; dpr = Math.min(devicePixelRatio || 1, 2, 2400 / Math.max(w, h)); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); off = null; drawn = false; fit(); kick();
}
function fit() {   // uspravan ekran: auto staje ispod prvog i iznad poslednjeg naslova, ma koliko ekran bio nizak
  const tall = W / H < 1.05, a = bands[0].el, z = bands.at(-1).el;
  S[0].cy = S[1].cy = tall ? Math.max(.52, (a.offsetTop + a.offsetHeight + 16 + .185 * W) / H) : .52;
  endCy = tall ? Math.min(.43, (z.offsetTop + 4 - .176 * W) / H) : .43;
}
const redraw = () => { off = null; drawn = false; root.classList.contains('calm') ? calm() : kick(); };
if (document.fonts) document.fonts.ready.then(() => { fit(); redraw(); });
cv.addEventListener('contextrestored', redraw);   // telefon ume da isprazni platno dok je kartica u pozadini
document.addEventListener('visibilitychange', () => { if (!document.hidden) redraw(); });
function rect(z, zoom = 1, cy = endCy) {   // z = 0: ceo auto sa prostorom za tekst, z = 1: preko celog ekrana
  const R = 16 / 9, tall = W / H < 1.05, cw = Math.max(W, H * R);
  const c = {w: cw, x: tall ? clamp(W / 2 - .6 * cw, W - cw, 0) : (W - cw) / 2, y: (H - cw / R) / 2};
  let o; if (tall) { const w = W * 1.36; o = {w, x: W / 2 - .505 * w, y: H * cy - .58 * w / R}; } else { const w = Math.min(cw * .96, H * R * 1.12, W * 1.2); o = {w, x: W - w * .965, y: H * (W / H < 1.5 ? .62 : .56) - .53 * w / R}; }
  const w = mix(o.w, c.w, z), r = {w: w * zoom, x: mix(o.x, c.x, z) - w * (zoom - 1) * LAMP[0], y: mix(o.y, c.y, z) - w / R * (zoom - 1) * LAMP[1]}; r.h = r.w / R; return r;
}
function edge(c, x0, y0, x1, y1, X, Y, w, h) { const q = c.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, `rgba(${BG},1)`); q.addColorStop(.35, `rgba(${BG},.75)`); q.addColorStop(1, `rgba(${BG},0)`); c.fillStyle = q; c.fillRect(X, Y, w, h); }
function layer(c, im, r) {   // slika i njene ivice koje se tope u pozadinu
  c.fillStyle = `rgb(${BG})`; c.fillRect(0, 0, W, H); if (!im) return; c.drawImage(im, r.x, r.y, r.w, r.h);
  const e = r.w * .13, v = r.h * .2, X = r.x + r.w, Y = r.y + r.h;
  if (r.x > -1) edge(c, r.x, 0, r.x + e, 0, r.x - 1, 0, e + 1, H); if (X < W + 1) edge(c, X, 0, X - e, 0, X - e, 0, e + 2, H);
  if (r.y > -1) edge(c, 0, r.y, 0, r.y + v, 0, r.y - 1, W, v + 1); if (Y < H + 1) edge(c, 0, Y, 0, Y - v, 0, Y - v, W, v + 2);
}
const place = (s, p) => rect(s.z(s.n ? map(p, s.p0, s.p1) : 0), s.m ? 1 + .06 * Math.sin(Math.PI * map(p, J[2].p1, J[4].p0)) : 1, s.cy);
function sweep(im, r, j, k) {   // nova slika ulazi iza trake svetla
  const sl = H * .22, b = Math.min(170, W * .17) * j.s, x = j.dir > 0 ? mix(-sl - b, W + b, k) : mix(W + b, -sl - b, k), far = j.dir > 0 ? -sl - 20 : W + sl + 20;
  g.save(); g.beginPath(); g.moveTo(far, -10); g.lineTo(x + sl, -10); g.lineTo(x, H + 10); g.lineTo(far, H + 10); g.closePath(); g.clip(); layer(g, im, r); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.transform(1, 0, -sl / H, 1, x + sl, 0);
  const q = g.createLinearGradient(-b, 0, b, 0), c = .008 * j.s, a = .13 * j.s;
  [[0, '255,132,36', 0], [.26, '255,132,36', a * .3], [.42, '255,140,44', a], [.5 - c, '255,180,96', .6], [.5, '255,242,220', 1], [.5 + c, '255,180,96', .6], [.58, '255,140,44', a], [.74, '255,132,36', a * .3], [1, '255,132,36', 0]].forEach(([o, rgb, al]) => q.addColorStop(o, `rgba(${rgb},${al})`));
  g.fillStyle = q; g.fillRect(-b, 0, 2 * b, H); g.restore();
}
function bloom(im, r, k) {   // lampa se pali na haubi i njen krug svetla se širi
  if (!off) { off = document.createElement('canvas'); off.width = cv.width; off.height = cv.height; }
  const c = off.getContext('2d'), x = r.x + LAMP[0] * r.w, y = r.y + .53 * r.h, R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.7 * Math.pow(k, 1.5) + 1;
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = 'source-over'; layer(c, im, r);
  c.globalCompositeOperation = 'destination-in'; const q = c.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(.5, 'rgba(0,0,0,.92)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(0, 0, W, H);
  g.drawImage(off, 0, 0, W, H);
  const h = Math.sin(Math.PI * Math.pow(k, .6)), G = Math.min(W, H) * (.25 + .8 * k), l = g.createRadialGradient(x, y, 0, x, y, G);
  l.addColorStop(0, `rgba(255,214,150,${(.75 * h).toFixed(3)})`); l.addColorStop(.12, `rgba(255,180,90,${(.34 * h).toFixed(3)})`); l.addColorStop(.45, `rgba(255,160,64,${(.1 * h).toFixed(3)})`); l.addColorStop(1, 'rgba(255,160,64,0)');
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = l; g.fillRect(0, 0, W, H); g.restore();
}
function draw(p) {
  const [a, b, j, k] = at_(p), r = place(a, p), base = find(a, p); if (!base && drawn) return; drawn = !!base;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); layer(g, base, r);
  if (b) {
    const im = find(b, p), q = place(b, p);
    if (im && j.t === 'fade') { g.globalAlpha = k; layer(g, im, q); g.globalAlpha = 1; }
    else if (im && j.t === 'bloom') bloom(im, q, k); else if (im) sweep(im, q, j, k);
  }
  const wake = clamp((performance.now() - born - 200) / 2000);   // pri otvaranju linija svetla sama pređe preko krova
  if (wake < 1 && p < .05) { const x = mix(r.x, r.x + r.w * 1.3, ease(wake)), q = g.createLinearGradient(x - r.w * .3, 0, x, 0); q.addColorStop(0, `rgba(${BG},0)`); q.addColorStop(1, `rgba(${BG},1)`); g.fillStyle = q; g.fillRect(0, 0, W, H); }
}
function text(p) {
  const intro = clamp((performance.now() - born - 300) / 1500);
  bands.forEach((b, i) => {
    const f = .018, op = Math.round((i === 0 ? 1 : ease(map(p, b.a, b.a + f))) * (i === bands.length - 1 ? 1 : 1 - ease(map(p, b.b - f, b.b))) * 100) / 100, k = Math.round((i === 0 ? intro : map(p, b.a, b.a + .05)) * 125) / 125;
    if (op !== b.op) { b.op = op; b.el.style.opacity = op; b.el.classList.toggle('on', op > 0); }
    if (k !== b.k) { b.k = k; b.el.style.setProperty('--k', k); }
  });
  $('#cue').classList.toggle('off', p > .02);
  return performance.now() - born < 2300;
}
const prog = () => { const r = hero.getBoundingClientRect(); return clamp(-r.top / (r.height - H || 1)); };
function tick(now) {
  raf = 0; const dt = Math.min(100, now - (last || now - 16)); last = now;
  if (snap) { cur = target; snap = false; }
  cur += (target - cur) * (1 - Math.pow(.86, dt / 16.667)); const rest = Math.abs(target - cur) < .0003; if (rest) cur = target;
  const ask = p => { const [a, b] = at_(p); want(frameOf(a, p)); if (b) want(frameOf(b, p)); };
  ask(cur); if (rest) for (const d of [.003, -.003, .006, -.006, .009, .012]) ask(clamp(cur + d)); else for (let m = 1; m < 8; m++) ask(target - (target - cur) * Math.pow(.86, m));
  draw(cur); const more = text(cur);
  if (!rest || more) raf = requestAnimationFrame(tick); else last = 0;
}
function kick() { if (!raf && born && !root.classList.contains('calm')) raf = requestAnimationFrame(tick); }
let queued = 0;
addEventListener('scroll', () => { if (queued) return; queued = requestAnimationFrame(() => { queued = 0; page(); if (F && !still.matches) { const t = prog(); if (t !== target) { target = t; kick(); } } }); }, {passive: true});
addEventListener('resize', () => { resize(); if (root.classList.contains('calm')) calm(); else { target = prog(); kick(); } page(); });

/* mirna verzija: bez kadrova ili kad posetilac traži manje pokreta */
function calm() {
  root.classList.add('calm'); resize(); cancelAnimationFrame(raf); raf = 0;
  const go = () => { g.setTransform(dpr, 0, 0, dpr, 0, 0); layer(g, calmIm, rect(0)); };
  if (calmIm) { if (calmIm.complete) go(); } else { calmIm = new Image(); calmIm.onload = go; calmIm.src = 'assets/img/kraj.webp'; }
  bands.forEach(b => { b.el.style.setProperty('--k', 1); b.op = b.k = -1; });
}
function start() { root.classList.remove('calm'); born = born || performance.now(); resize(); target = cur = prog(); if (!set) load(); kick(); }
if (!F || still.matches) calm(); else start();
still.addEventListener('change', () => { if (F) still.matches ? calm() : start(); page(); });

/* daleke skokove iz menija ne puštamo kroz ceo film */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'), t = a && document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
  if (Math.abs(t.getBoundingClientRect().top) > innerHeight * 2.5) { root.style.scrollBehavior = 'auto'; snap = true; requestAnimationFrame(() => requestAnimationFrame(() => { root.style.scrollBehavior = ''; })); }
});
page();
})();
