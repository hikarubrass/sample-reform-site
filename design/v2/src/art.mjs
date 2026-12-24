// 案の絵を全部 SVG で書き出す。node src/art.mjs
import fs from 'node:fs';
const OUT = new URL('../svg/', import.meta.url);
const f = (n) => +n.toFixed(1);
const FIT = /-(in|face)$|^flap$/; // 枠の形に合わせて伸ばしてよい絵
const save = (name, w, h, body, vb = `0 0 ${w} ${h}`) =>
  fs.writeFileSync(new URL(name + '.svg', OUT), `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}"${FIT.test(name) ? ' preserveAspectRatio="none"' : ''}>${body.replace(/\n\s*/g, '')}</svg>\n`);

/* ---- 色 ---- */
const INK = '#18332c', DOT = '#33564b';
const LEAF = { green: ['#c5d6cc', '#b4cabe', '#d2dfd7'], pink: ['#e3c9cf', '#d6b5bd', '#efdde1'], deep: ['#7fa596', '#6b9484', '#96b7aa'] };

/* ---- 材料 ---- */
const defs = `<linearGradient id="w" x1="0" x2="1"><stop offset="0" stop-color="#f0c48f"/><stop offset=".7" stop-color="#dfa869"/><stop offset=".86" stop-color="#c48a4e"/><stop offset="1" stop-color="#8d5a2e"/></linearGradient>
<linearGradient id="h" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f0c48f"/><stop offset=".72" stop-color="#d79d5f"/><stop offset="1" stop-color="#8d5a2e"/></linearGradient>
<linearGradient id="c" x1="0" x2="1"><stop offset="0" stop-color="#8f4a35"/><stop offset=".3" stop-color="#f3b79c"/><stop offset=".55" stop-color="#cf7c5e"/><stop offset="1" stop-color="#7a3b2a"/></linearGradient>
<linearGradient id="ch" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8f4a35"/><stop offset=".3" stop-color="#f3b79c"/><stop offset=".55" stop-color="#cf7c5e"/><stop offset="1" stop-color="#7a3b2a"/></linearGradient>
<radialGradient id="m"><stop offset="0" stop-color="#1d0f09" stop-opacity=".85"/><stop offset=".45" stop-color="#2a1710" stop-opacity=".6"/><stop offset="1" stop-color="#2a1710" stop-opacity="0"/></radialGradient>`;
const planks = (w, h, s) => {
  let o = `<path d="M0 0H${w}V${h}H0Z" fill="#4a332a"/>`, a = '', b = '';
  for (let y = 0; y < h; y += s) { a += `M0 ${y}H${w}`; b += `M0 ${y + 3}H${w}`; }
  return `${o}<path d="${a}" stroke="#2f1f19" stroke-width="3"/><path d="${b}" stroke="#664739" stroke-width="1.4"/>`;
};
const stud = (x, y, w, h) => `<path d="M${x + w} ${y}h${f(w * .4)}v${h}h${-f(w * .4)}z" fill="#1c110d" opacity=".5"/><path d="M${x} ${y}h${w}v${h}h${-w}z" fill="url(#w)"/><path d="M${f(x + w * .24)} ${y}v${h}M${f(x + w * .55)} ${y}v${h}M${f(x + w * .7)} ${y}v${h}" stroke="#b67f48" opacity=".55"/>`;
const beam = (x, y, w, h) => `<path d="M${x} ${y}h${w}v${h}h${-w}z" fill="url(#h)"/><path d="M${x} ${f(y + h * .3)}h${w}M${x} ${f(y + h * .56)}h${w}" stroke="#b67f48" opacity=".5"/>`;
const copper = (x, y, w, h) => `<path d="M${x + w} ${y}h${f(w * .6)}v${h}h${-f(w * .6)}z" fill="#1c110d" opacity=".45"/><path d="M${x} ${y}h${w}v${h}h${-w}z" fill="url(#c)"/>`;
const tube = (d, w) => `<path d="${d}" fill="none" stroke="#1c110d" stroke-width="${w + 4}" opacity=".45" transform="translate(4 5)"/><path d="${d}" fill="none" stroke="#8d9a9d" stroke-width="${w}"/><path d="${d}" fill="none" stroke="#c8d0d2" stroke-width="${w * .72}"/><path d="${d}" fill="none" stroke="#f2f5f5" stroke-width="${w * .2}" transform="translate(-${w * .1} -${w * .18})"/>`;
const damp = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${f(r * 1.3)}" ry="${r}" fill="url(#m)"/>`;
const soil = (y, h) => `<path d="M0 ${y}H640V${y + h}H0Z" fill="#33241d"/><g fill="#4d3a30"><ellipse cx="330" cy="${y + h - 14}" rx="26" ry="10"/><ellipse cx="520" cy="${y + h - 24}" rx="18" ry="8"/><ellipse cx="600" cy="${y + h - 8}" rx="30" ry="11"/><ellipse cx="420" cy="${y + h - 2}" rx="22" ry="9"/></g>`;
const dots = (d, w = 4.4, g = 11) => `<path d="${d}" fill="none" stroke="${DOT}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray=".1 ${g}"/>`;
const solid = `stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"`;
const front = `<linearGradient id="f" x1="0" y1="0" x2=".6" y2="1"><stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#cfd9d8"/></linearGradient><filter id="d" x="-20%" y="-20%" width="150%" height="160%"><feDropShadow dx="7" dy="10" stdDeviation="6" flood-color="#1c2b26" flood-opacity=".3"/></filter>`;

/* ---- 壁紙と仕上げの模様（くり返して敷く） ---- */
const leaf = (x, y, r, s, c) => `<path transform="translate(${x} ${y})rotate(${r})scale(${s})" d="M0 0C7-13 26-15 42 0 26 11 9 10 0 0Z" fill="${c}"/>`;
const sprig = (x, y, a, b, flip) => `<g transform="translate(${x} ${y})${flip ? 'scale(-1 1)' : ''}"><path d="M0 92C-14 62 16 34 0-6-7-26 0-44 12-54" fill="none" stroke="${a}" stroke-width="2.2" stroke-linecap="round"/>${leaf(-3, 76, -28, .85, a)}${leaf(-4, 70, 208, .8, b)}${leaf(6, 44, -34, .95, b)}${leaf(5, 38, 214, .95, a)}${leaf(1, 6, -24, .9, a)}${leaf(0, 0, 205, .85, b)}${leaf(-1, -28, -30, .7, b)}${leaf(-1, -30, 222, .62, a)}${leaf(12, -54, -62, .6, a)}<circle cx="-20" cy="22" r="4" fill="${a}"/><circle cx="26" cy="64" r="4" fill="${a}"/></g>`;
const leafTile = ([bg, a, b]) => `<path d="M0 0H150V196H0Z" fill="${bg}"/>${sprig(38, 70, a, b)}${sprig(113, 168, a, b, 1)}${sprig(113, -28, a, b, 1)}${sprig(38, 266, a, b)}`;
const leafPat = (id, c, s) => `<pattern id="${id}" width="150" height="196" patternUnits="userSpaceOnUse" patternTransform="scale(${s})">${leafTile(c)}</pattern>`;
const PAT = {
  bath: `<pattern id="p" width="58" height="58" patternUnits="userSpaceOnUse"><path d="M0 0H58V58H0Z" fill="#a9c6d0"/><rect x="2" y="2" width="54" height="54" rx="3" fill="#cbdfe5"/><path d="M6 52V6H52" fill="none" stroke="#e6f1f4" stroke-width="3"/></pattern>`,
  kitchen: `<pattern id="p" width="104" height="70" patternUnits="userSpaceOnUse"><path d="M0 0H104V70H0Z" fill="#d3bd86"/><g fill="#ecdcae"><rect x="1.500" y="1.500" width="101" height="32" rx="2"/><rect x="-50.500" y="36.500" width="101" height="32" rx="2"/><rect x="53.500" y="36.500" width="101" height="32" rx="2"/></g><path d="M6 6H98M0 41H46M58 41H104" stroke="#f8eecd" stroke-width="2.2"/></pattern>`,
  floor: `<pattern id="p" width="80" height="160" patternUnits="userSpaceOnUse" patternTransform="rotate(45)scale(.92)"><path d="M0 0H80V160H0Z" fill="#c39460"/><path d="M1 1H39V159H1Z" fill="#dcb486"/><path d="M41 1H79V79H41Z" fill="#d2a675"/><path d="M41 81H79V159H41Z" fill="#e2be93"/><path d="M12 0V160M28 20V150M52 0V70M66 10V80M54 90V160M70 80V150" stroke="#c4966180" stroke-width="1.200"/></pattern>`,
  handrail: leafPat('p', LEAF.pink, .86),
};

/* ---- 角のめくれ ---- P1-P2 が折れ目、C が角。中は in、めくれた紙は flap */
function peel(P1, P2, C, k, e) {
  const d = [P2[0] - P1[0], P2[1] - P1[1]], L = Math.hypot(...d), u = d.map((v) => v / L);
  const v = [C[0] - P1[0], C[1] - P1[1]], a = v[0] * u[0] + v[1] * u[1], pr = [P1[0] + u[0] * a, P1[1] + u[1] * a];
  const pp = [C[0] - pr[0], C[1] - pr[1]], hp = Math.hypot(...pp), n = pp.map((x) => x / hp), T = [pr[0] - pp[0] * k, pr[1] - pp[1] * k];
  const at = (t, o) => [P1[0] + d[0] * t + n[0] * o, P1[1] + d[1] * t + n[1] * o], p = (q) => `${f(q[0])} ${f(q[1])}`;
  const fold = `C${p(at(.3, e))} ${p(at(.7, e))} ${p(P2)}`;
  const mid = (A, Z, o) => { const x = [Z[0] - A[0], Z[1] - A[1]], l = Math.hypot(...x), m = [-x[1] / l, x[0] / l]; return [[A[0] + x[0] * .35 + m[0] * o, A[1] + x[1] * .35 + m[1] * o], [A[0] + x[0] * .72 + m[0] * o * .5, A[1] + x[1] * .72 + m[1] * o * .5]]; };
  const s = u[0] * n[1] - u[1] * n[0] > 0 ? 1 : -1, m1 = mid(P2, T, -e * .9 * s), m2 = mid(T, P1, -e * .6 * s);
  const flap = `M${p(P1)}${fold}C${p(m1[0])} ${p(m1[1])} ${p(T)}C${p(m2[0])} ${p(m2[1])} ${p(P1)}Z`, open = `M${p(P1)}${fold}L${p(C)}Z`, c = at(a / L, e * .75);
  return { open, flap, grad: `<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="${f(c[0])}" y1="${f(c[1])}" x2="${f(T[0])}" y2="${f(T[1])}"><stop offset="0" stop-color="#a9aaa0"/><stop offset=".1" stop-color="#dcdcd4"/><stop offset=".24" stop-color="#fdfdfb"/><stop offset=".5" stop-color="#e9e9e3"/><stop offset=".78" stop-color="#d3d4cb"/><stop offset="1" stop-color="#f1f1ec"/></linearGradient>` };
}
// めくれた紙と、その影・中へ落ちる影
const flapArt = (P, blur, dx, dy) => `<defs>${P.grad}<clipPath id="o"><path d="${P.open}"/></clipPath><filter id="s" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${blur}"/></filter></defs><g clip-path="url(#o)"><path d="${P.flap}" fill="none" stroke="#120a07" stroke-width="${blur * 4}" opacity=".55" filter="url(#s)"/></g><path d="${P.flap}" fill="#1f3a31" opacity=".4" filter="url(#s)" transform="translate(${dx} ${dy})"/><path d="${P.flap}" fill="url(#g)"/>`;

save('leaf-green', 150, 196, leafTile(LEAF.green));
save('leaf-deep', 150, 196, leafTile(LEAF.deep));

/* ---- トップの最初の絵: 中・めくれた紙・点線（下へくり返す） ---- */
{
  const A = 598, H = 560, st = [94, 276, 458];
  const cable = `M376 0C402 90 346 190 376 380V${H}`;
  save('hero-pc-in', A, H, `<defs>${defs}</defs>${planks(A, H, 54)}${st.map((x) => stud(x, 0, 46, H)).join('')}${beam(140, 150, 136, 30)}${beam(322, 210, 136, 30)}${copper(188, 0, 18, H)}<rect x="185" y="92" width="24" height="24" rx="2" fill="url(#c)"/><path d="${cable}" fill="none" stroke="#1c110d" opacity=".4" stroke-width="12" transform="translate(7 0)"/><path d="${cable}" fill="none" stroke="#eceae2" stroke-width="10"/>`);
  save('hero-pc-flap', 658, 620, flapArt(peel([0, 0], [A, H], [A, 0], .55, 46), 15, -10, 24), '-60 0 658 620');
  save('hero-pc-dots', A, 11, `<path d="${[...st.flatMap((x) => [x, x + 46]), 188, 206].map((x) => `M${x} 5.500h.1`).join('')}" stroke="${DOT}" stroke-width="4.200" stroke-linecap="round"/>`);
}
{
  const A = 294, H = 202, st = [100, 180, 254];
  const cable = `M226 0C236 40 214 80 226 150V${H}`;
  save('hero-sp-in', A, H, `<defs>${defs}</defs>${planks(A, H, 26)}${st.map((x) => stud(x, 0, 22, H)).join('')}${beam(94, 158, 86, 14)}${beam(202, 122, 52, 14)}${copper(144, 0, 9, H)}<path d="${cable}" fill="none" stroke="#1c110d" opacity=".4" stroke-width="6" transform="translate(3 0)"/><path d="${cable}" fill="none" stroke="#eceae2" stroke-width="5"/>`);
  save('hero-sp-flap', 324, 222, flapArt(peel([0, H], [A, 0], [A, H], .5, 16), 6, -5, 9), '-30 -20 324 222');
  save('hero-sp-dots', A, 7, `<path d="${[...st.flatMap((x) => [x, x + 22]), 144, 153].map((x) => `M${x} 3.500h.1`).join('')}" stroke="${DOT}" stroke-width="2.700" stroke-linecap="round"/>`);
}

/* ---- 場所の絵（640×480）: 中 -in・表 -face・手前の物 -front と、共通のめくれた紙 flap ---- */
save('flap', 640, 480, flapArt(peel([230, 480], [640, 60], [640, 480], .5, 28), 12, -7, 12));
const pair = (x, w, y1, y2) => `M${x} ${y1}V${y2}M${x + w} ${y1}V${y2}`;
const FL = 318; // 床の高さ。下は床下
const slab = `<path d="M0 ${FL}H640V${FL + 10}H0Z" fill="#fff"/><path d="M0 ${FL}H640M0 ${FL + 10}H640" stroke="${INK}" stroke-width="3"/>`;
const under = `<path d="M0 ${FL}H640V480H0Z" fill="#e6ede8"/>`;
const box = (x, y, w, h) => `M${x} ${y}H${x + w}M${x} ${y + h}H${x + w}`;
const Z = {
  bath: {
    in: `${planks(640, FL, 40)}${[300, 460, 600].map((x) => stud(x, 0, 34, FL)).join('')}${copper(390, 0, 15, FL)}${soil(FL, 162)}${beam(0, FL + 12, 640, 34)}${damp(478, FL - 6, 34)}${damp(505, FL + 28, 40)}${tube('M150 328V378Q150 390 166 391L640 409', 22)}${slab}`,
    face: `<path d="M0 0H640V${FL}H0Z" fill="url(#p)"/>${under}${slab}${dots([pair(300, 34, 8, FL - 8), pair(460, 34, 8, FL - 8), pair(600, 34, 8, FL - 8), pair(390, 15, 8, FL - 8), `M8 ${FL + 47}H640`, 'M139 370V384Q139 401 160 402L640 420M161 370V376L640 398'].join(''))}`,
    front: `<g filter="url(#d)" ${solid}><path fill="#eaf4f6" d="M56 40H176V126H56Z"/><path d="M116 40V126M56 83H176" fill="none" stroke-width="3"/><path fill="none" d="M236 198V152Q236 124 210 124T184 150M172 152H198"/><path fill="url(#f)" d="M34 198H270C270 268 250 302 220 302H86C56 302 34 268 34 198Z"/><path fill="none" d="M22 198H282M78 302V316M228 302V316"/></g>`,
  },
  kitchen: {
    in: `${planks(640, FL, 40)}${[340, 470, 606].map((x) => stud(x, 0, 32, FL)).join('')}${copper(546, 0, 16, 244)}<path d="M300 236H562V252H300Z" fill="url(#ch)"/><rect x="540" y="230" width="28" height="28" rx="3" fill="url(#c)"/>${soil(FL, 162)}${beam(0, FL + 12, 640, 34)}${damp(400, FL + 26, 30)}${tube('M190 328V378Q190 390 206 391L640 409', 22)}${slab}`,
    face: `<path d="M0 0H640V${FL}H0Z" fill="url(#p)"/>${under}${slab}${dots([pair(340, 32, 8, FL - 8), pair(470, 32, 8, FL - 8), pair(606, 32, 8, FL - 8), 'M546 8V236H312M562 8V252H312', `M8 ${FL + 47}H640`, 'M179 370V384Q179 401 200 402L640 420M201 370V376L640 398'].join(''))}`,
    front: `<g filter="url(#d)" ${solid}><path fill="url(#f)" d="M44 208H292V316H44Z"/><path fill="none" d="M30 206H306M168 208V316M150 256V268M186 256V268"/><path fill="none" d="M206 204V132Q206 100 176 100T146 130V146M190 204H222"/></g>`,
  },
  floor: {
    in: `<path d="M0 0H640V480H0Z" fill="#33241d"/>${[20, 106, 192, 278, 364, 450].map((y) => `<path d="M0 ${y + 24}H640V${y + 36}H0Z" fill="#1c110d" opacity=".5"/>${beam(0, y, 640, 26)}`).join('')}${damp(590, 376, 36)}<path d="M0 0H640V262L418 480H0Z" fill="#1c110d" opacity=".45" transform="translate(5 9)"/><path d="M0 0H640V262L418 480H0Z" fill="#ead2a6"/><path d="M640 262L418 480" stroke="#b98d55" stroke-width="7"/><path d="M300 0V480M440 40V440M520 0V370M230 60V480" stroke="#d9ba85" stroke-width="3"/>${dots([106, 192, 278, 364].map((y) => `M240 ${y}H${f(Math.min(640, 640 - (y - 262) * 1.018) - 14)}M240 ${y + 26}H${f(Math.min(640, 640 - (y + 26 - 262) * 1.018) - 14)}`).join(''))}`,
    face: `<path d="M0 0H640V480H0Z" fill="url(#p)"/>${dots([20, 106, 192, 278, 364, 450].map((y) => box(8, y, 632, 26)).join('') + 'M640 262L418 480')}`,
    front: `<g filter="url(#d)" ${solid} transform="rotate(-14 130 330)">${[84, 168].map((x) => `<path fill="url(#f)" d="M${x} 262C${x + 40} 262 ${x + 56} 288 ${x + 54} 324C${x + 52} 350 ${x + 48} 360 ${x + 48} 388C${x + 48} 424 ${x + 10} 424 ${x + 6} 388C${x + 4} 360 ${x - 6} 344 ${x - 6} 310C${x - 6} 282 ${x - 4} 262 ${x} 262Z"/><path fill="#d6b5bd" d="M${x} 262C${x + 40} 262 ${x + 56} 288 ${x + 54} 324C${x + 30} 338 ${x + 12} 334 ${x - 6} 316C${x - 6} 282 ${x - 4} 262 ${x} 262Z"/>`).join('')}</g>`,
  },
  handrail: {
    in: `${planks(640, 480, 40)}${[22, 254, 484].map((x) => stud(x, 0, 34, 480)).join('')}${beam(518, 330, 122, 26)}${beam(288, 392, 196, 26)}${copper(580, 0, 14, 480)}${damp(500, 420, 32)}`,
    face: `<path d="M0 0H640V480H0Z" fill="url(#p)"/>${dots([pair(22, 34, 8, 446), pair(254, 34, 8, 446), pair(484, 34, 8, 446), pair(580, 14, 8, 446)].join(''))}`,
    front: `<path d="M0 452H640V480H0Z" fill="#fbfcfa"/><path d="M0 452H640M0 462H640" stroke="#8ea89b" stroke-width="2.500"/><g filter="url(#d)" ${solid}><path fill="url(#h)" d="M26 172H284V214H26Z"/><path d="M40 184h.1M40 202h.1M270 184h.1M270 202h.1" stroke-width="8"/><path fill="url(#f)" d="M136 160H166V226H136ZM486 160H516V226H486Z"/><path fill="url(#f)" d="M66 180H586A13 13 0 0 1 586 206H66A13 13 0 0 1 66 180Z"/></g>`,
  },
};
for (const [k, z] of Object.entries(Z)) {
  save(`${k}-in`, 640, 480, `<defs>${defs}</defs>${z.in}`);
  save(`${k}-face`, 640, 480, `<defs>${PAT[k]}</defs>${z.face}`);
  save(`${k}-front`, 640, 480, `<defs>${front}${defs}</defs>${z.front}`);
}

/* ---- 壁紙の角だけの絵（料金・会社案内・404・見積書） ---- */
{
  const P = peel([0, 300], [400, 0], [400, 300], .5, 20);
  save('corner', 440, 330, `<defs>${defs}<clipPath id="q"><path d="${P.open}"/></clipPath></defs><g clip-path="url(#q)">${planks(400, 300, 40)}${[150, 254, 350].map((x) => stud(x, 0, 32, 300)).join('')}${beam(182, 236, 72, 22)}${copper(312, 0, 14, 300)}</g>${flapArt(P, 9, -6, 10)}`, '-40 -30 440 330');
}
/* ---- 料金の帯 ---- */
save('strip-in', 36, 32, `<defs>${defs}</defs><path d="M0 0H36V32H0Z" fill="#4a332a"/><path d="M0 10H36M0 21H36" stroke="#2f1f19" stroke-width="2"/>${stud(6, 0, 14, 32)}`);
save('strip-curl', 22, 32, `<path d="M20 0L0 32H22V0Z" fill="#1c110d" opacity=".28"/><path d="M20 0C10 8 4 18 6 32 14 26 20 16 20 0Z" fill="#f6f6f1"/>`, '0 0 22 32');

/* ---- 止まる手順（320×240） ---- */
const mini = (P) => flapArt(P, 6, -4, 7);
const wallIn = (x0 = 0) => `${planks(320, 212, 30)}${[60, 150, 244].map((x) => stud(x, 0, 30, 212)).join('')}${beam(0, 188, 320, 24)}`;
const rot = `<path d="M150 212V138L157 128 163 136 170 122 180 134V212Z" fill="#3a2016"/><path d="M156 212V152L164 146 172 154V212Z" fill="#23120b"/>`;
const base = `<path d="M0 212H320V240H0Z" fill="#fbfcfa"/><path d="M0 212H320M0 220H320" stroke="#8ea89b" stroke-width="2"/>`;
const lp = leafPat('p', LEAF.green, .52);
const wp = `<path d="M0 0H320V212H0Z" fill="url(#p)"/>`;
{
  const a = peel([96, 212], [320, 20], [320, 212], .5, 15);
  save('step-1', 320, 240, `<defs>${defs}${lp}<clipPath id="q"><path d="${a.open}"/></clipPath></defs>${wp}<g clip-path="url(#q)">${wallIn()}</g>${mini(a)}${base}`);
  const hammer = `<g transform="translate(214 196)rotate(-8)"><path d="M0 0H84V10H0Z" fill="#c98f52" stroke="${INK}" stroke-width="2.500"/><path d="M-20-12H2V22H-20ZM-28-8H-20V18H-28Z" fill="#5d6b6a" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/></g>`;
  save('step-2', 320, 240, `<defs>${defs}${lp}</defs>${wallIn()}${rot}<path d="M0 0H72C60 40 82 70 66 110 56 150 76 180 64 212H0Z" fill="url(#p)"/><path d="M72 0C60 40 82 70 66 110 56 150 76 180 64 212L74 212C90 176 70 150 80 110 96 70 76 40 86 0Z" fill="#f6f6f1"/>${base}${hammer}`);
  save('step-3', 320, 240, `<defs>${defs}${lp}<filter id="s" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="4" dy="9" stdDeviation="7" flood-color="#1f3a31" flood-opacity=".45"/></filter><clipPath id="q"><path d="M0 0H160V122H0Z"/></clipPath></defs><path d="M0 0H320V240H0Z" fill="url(#p)"/><g transform="translate(78 30)rotate(-5 82 90)" filter="url(#s)"><path d="M-14-14H174V166H-14Z" fill="#fff"/><g clip-path="url(#q)"><g transform="translate(-84 -96)">${wallIn()}${rot}</g></g></g>`);
  save('step-4', 320, 240, `<defs><filter id="s" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="3" dy="7" stdDeviation="6" flood-color="#1f3a31" flood-opacity=".25"/></filter></defs><path d="M0 0H320V240H0Z" fill="#e6ede8"/><g filter="url(#s)"><path d="M34 34H214A10 10 0 0 1 224 44V112A10 10 0 0 1 214 122H88L58 148V122H34A10 10 0 0 1 24 112V44A10 10 0 0 1 34 34Z" fill="#fff"/><path d="M134 100H286A10 10 0 0 1 296 110V182A10 10 0 0 1 286 192H262V216L234 192H134A10 10 0 0 1 124 182V110A10 10 0 0 1 134 100Z" fill="#1f463c"/></g><path d="M48 62H172M48 84H140" stroke="#8ea89b" stroke-width="7" stroke-linecap="round"/><path d="M182 148L202 168 240 126" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`);
  const b = peel([206, 212], [320, 112], [320, 212], .5, 9);
  save('step-5', 320, 240, `<defs>${defs}${lp}<clipPath id="q"><path d="M96 0H320V212H96Z"/></clipPath></defs>${wallIn()}<path d="M150 118H180V212H150Z" fill="#f8e2bd" stroke="#8d5a2e" stroke-width="2.500"/><path d="M156 128h.1M174 128h.1M156 200h.1M174 200h.1" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M0 0H122C112 40 130 74 118 112 108 150 126 182 116 212H0Z" fill="url(#p)"/><path d="M122 0C112 40 130 74 118 112 108 150 126 182 116 212L126 212C142 178 122 150 132 112 146 72 126 40 136 0Z" fill="#f6f6f1"/>${base}`);
}

/* ---- 手すりと柱を上から切った絵（320×130）。壁の裏の柱は点線 ---- */
{
  const board = `<path d="M0 58H320V68H0Z" fill="#efdde1"/><path d="M0 58H320M0 68H320" stroke="${INK}" stroke-width="2.500"/>`;
  const post = (x) => `<path d="M${x} 8H${x + 50}V56H${x}Z" fill="#f0d3aa"/>${dots(`M${x} 8H${x + 50}V54H${x}Z`, 3, 7)}`;
  const screw = (x, y, l) => `<path d="M${x} ${y}V${y - l}" stroke="${INK}" stroke-width="3.500"/><path d="M${x - 5} ${y}H${x + 5}" stroke="${INK}" stroke-width="4"/>`;
  const rail = (y) => `<path d="M140 ${y}H180V${y + 10}H140ZM153 ${y + 10}H167V${y + 28}H153Z" fill="#fff" stroke="${INK}" stroke-width="2.500"/><path d="M12 ${y + 28}H308V${y + 42}H12Z" fill="#fff" stroke="${INK}" stroke-width="2.500"/>`;
  save('rail-cut-1', 320, 130, `${post(135)}${board}${rail(68)}${screw(146, 78, 42)}${screw(174, 78, 42)}`);
  save('rail-cut-2', 320, 130, `${post(12)}${post(258)}${board}<path d="M18 68H302V80H18Z" fill="#dfa869" stroke="${INK}" stroke-width="2.500"/>${screw(37, 80, 44)}${screw(283, 80, 44)}${rail(80)}${screw(146, 90, 28)}${screw(174, 90, 28)}`);
}

/* ---- 受ける範囲の家（640×440） ---- */
{
  const g = ['#dfe5e1', '#c3cec8', '#eef2ef'];
  const pats = Object.entries(PAT).map(([k, p]) => p.replace('id="p"', `id="${k}"`).replace(/patternTransform="scale\([^"]*"/, 'patternTransform="scale(.5)"')).join('');
  const R = [['bath', 118, 176], ['kitchen', 278, 176], ['floor', 118, 288], ['handrail', 278, 288]];
  save('scope-house', 640, 440, `<defs>${pats}</defs><path d="M0 412H640" stroke="#8ea89b" stroke-width="3"/><path d="M486 250H612V412H486Z" fill="${g[2]}" stroke="${g[1]}" stroke-width="4"/><path d="M476 250L622 214V250Z" fill="${g[0]}" stroke="${g[1]}" stroke-width="4" stroke-linejoin="round"/><path d="M52 150H474V412H52Z" fill="${g[0]}" stroke="${g[1]}" stroke-width="4"/><path d="M30 154L268 30 506 154Z" fill="${g[2]}" stroke="${g[1]}" stroke-width="4" stroke-linejoin="round"/>${R.map(([k, x, y]) => `<path d="M${x} ${y}h160v112h-160z" fill="url(#${k})"/>`).join('')}<path d="M278 176V400M118 288H438" stroke="#fff" stroke-width="7"/><path d="M118 176H438V400H118Z" fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>`);
}
/* ---- 印 ---- */
const mk = `<path d="M0 0H26V12L12 30H0Z" fill="#24564a"/><path d="M26 12L12 30L10 17Z" fill="#b9cfc4"/><path d="M26 12V30H12Z" fill="#d79d5f"/>`;
save('mark', 26, 30, mk);
save('mark-white', 26, 30, mk.replace('#24564a', '#fff'));
save('icon', 32, 32, `<path d="M0 0H32V32H0Z" fill="#fff"/><g transform="translate(3 1)">${mk}</g>`);
console.log(fs.readdirSync(OUT).map((n) => `${n} ${(fs.statSync(new URL(n, OUT)).size / 1024).toFixed(1)}KB`).join('\n'));
