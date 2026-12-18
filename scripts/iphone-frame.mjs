#!/usr/bin/env node
// Draws the landing page's phone (an iPhone 17 Pro Max, front, in a dark blue aluminium) as one SVG,
// with a transparent hole where the app's screenshot shows through (site.css, .phone).
//   node scripts/iphone-frame.mjs > static/img/iphone.svg
//
// Units: the screen's pixels (1320 × 2868 at 460 ppi). The body is 78.0 × 163.4 mm, so 46 px of
// bezel all round. Corners: Apple's continuous ("squircle") curve, as in the simulator's screen
// mask for this phone (it reaches 255 px along each edge); the body's corners are the same curve,
// scaled for a 46 px wider radius.

const SW = 1320, SH = 2868, B = 46;
const W = SW + 2 * B, H = SH + 2 * B; // 1412 × 2960

// One corner of the screen mask, from the top edge to the right edge: (distance from the right
// edge, distance from the top edge).
const CORNER = [
  [255.489, 0],
  [239.363, 0], [223.243, 0.048], [207.118, 0.645],
  [188.651, 1.329], [170.391, 2.73], [152.164, 6.127],
  [115.374, 12.984], [81.911, 27.868], [54.888, 54.891],
  [27.863, 81.916], [12.979, 115.383], [6.124, 152.177],
  [2.73, 170.39], [1.33, 188.638], [0.645, 207.093],
  [0.052, 223.062], [0, 239.029], [0, 255.489],
];
// The curve's radius where it is roundest (at 45°): 54.89 / (1 − 1/√2).
const APEX = 187.4;

const f = (n) => +n.toFixed(2);

/** A rounded rectangle with continuous corners whose roundest radius is `r`, clockwise. */
function squircle(x, y, w, h, r) {
  const k = r / APEX;
  const pts = CORNER.map(([a, b]) => [a * k, b * k]);
  const e = pts[0][0];
  let d = `M${f(x + e)},${f(y)}H${f(x + w - e)}`;
  const curve = (map) => {
    for (let i = 1; i < pts.length; i += 3) {
      const [p1, p2, p3] = [pts[i], pts[i + 1], pts[i + 2]].map(map);
      d += `C${p1.map(f)} ${p2.map(f)} ${p3.map(f)}`;
    }
  };
  curve(([a, b]) => [x + w - a, y + b]); // top right
  d += `V${f(y + h - e)}`;
  curve(([a, b]) => [x + w - b, y + h - a]); // bottom right
  d += `H${f(x + e)}`;
  curve(([a, b]) => [x + a, y + h - b]); // bottom left
  d += `V${f(y + e)}`;
  curve(([a, b]) => [x + b, y + a]); // top left
  return d + 'Z';
}

const R_SCREEN = APEX;
const R_BODY = APEX + B;
const RIM = 13; // the aluminium band seen from the front
const outer = squircle(0, 0, W, H, R_BODY);
const rimInner = squircle(RIM, RIM, W - 2 * RIM, H - 2 * RIM, R_BODY - RIM);
const screen = squircle(B, B, SW, SH, R_SCREEN);

// Side buttons (mm from the top → px): Action, volume up and down on the left; the side button and
// Camera Control on the right.
const mm = (v) => (v * SH) / 158.36;
const button = (side, from, to, depth = 9) => {
  const y = mm(from), h = mm(to) - mm(from);
  const x = side === 'left' ? -depth : W - 14;
  return `<rect x="${f(x)}" y="${f(y)}" width="${depth + 14}" height="${f(h)}" rx="${depth}" fill="url(#btn)"/>`;
};

// The Dynamic Island: 376 × 110 px, 42 px from the top of the screen, as the simulator draws it
// into a screenshot when it shows (half a pixel more all round, so it covers that one exactly).
const island = { w: 377, h: 111, y: B + 41.5 };
island.x = (W - island.w) / 2;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 0 ${W + 24} ${H}" width="${W + 24}" height="${H}">
<defs>
<linearGradient id="alu" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
<stop offset="0" stop-color="#7d8aa6"/><stop offset=".08" stop-color="#3a4459"/><stop offset=".45" stop-color="#232a3a"/><stop offset=".85" stop-color="#1a1f2b"/><stop offset="1" stop-color="#4a5670"/>
</linearGradient>
<linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".06" stop-color="#fff" stop-opacity="0"/><stop offset=".94" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".14"/>
</linearGradient>
<linearGradient id="btn" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#1b2130"/><stop offset=".5" stop-color="#4b5671"/><stop offset="1" stop-color="#1b2130"/>
</linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2=".7" y2=".55">
<stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
</linearGradient>
<radialGradient id="lens" cx=".5" cy=".5" r=".5">
<stop offset="0" stop-color="#2a3550"/><stop offset=".55" stop-color="#0d1220"/><stop offset="1" stop-color="#000"/>
</radialGradient>
</defs>
${button('left', 26.6, 35.1)}
${button('left', 40.4, 52.6)}
${button('left', 55.4, 67.6)}
${button('right', 44.0, 61.0)}
${button('right', 108.0, 126.0, 4)}
<path fill="url(#alu)" fill-rule="evenodd" d="${outer}${rimInner}"/>
<path fill="url(#sheen)" fill-rule="evenodd" d="${outer}${rimInner}"/>
<path fill="none" stroke="#000" stroke-opacity=".55" stroke-width="2" d="${outer}"/>
<path fill="#030407" fill-rule="evenodd" d="${rimInner}${screen}"/>
<path fill="none" stroke="#fff" stroke-opacity=".10" stroke-width="2" d="${squircle(RIM + 1, RIM + 1, W - 2 * RIM - 2, H - 2 * RIM - 2, R_BODY - RIM - 1)}"/>
<rect x="${island.x}" y="${island.y}" width="${island.w}" height="${island.h}" rx="${island.h / 2}" fill="#000"/>
<circle cx="${island.x + island.w - island.h / 2}" cy="${island.y + island.h / 2}" r="${f(island.h * 0.27)}" fill="url(#lens)"/>
<path fill="url(#glass)" d="${screen}"/>
</svg>
`;
process.stdout.write(svg);
