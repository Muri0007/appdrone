// Funções de contraste WCAG 2.x (compartilhadas pelo script e pelos testes).
export const MIN = { text: 4.5, large: 3, ui: 3 };

export function parseTokens(css) {
  const tokens = {};
  for (const m of css.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g))
    tokens[m[1]] = m[2].toLowerCase();
  return tokens;
}

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb) => "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

/** color-mix(in srgb, a p, b) */
export function mix(a, p, b) {
  const x = toRgb(a),
    y = toRgb(b);
  return toHex(x.map((v, i) => v * p + y[i] * (1 - p)));
}

export function luminance(hex) {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export function resolveColors(tokens, derived) {
  const all = { ...tokens };
  for (const [name, [a, p, b]] of Object.entries(derived)) all[name] = mix(tokens[a], p, tokens[b]);
  return all;
}

export function evaluate(colors, pairs) {
  return pairs.map((p) => {
    if (!colors[p.fg] || !colors[p.bg])
      return { ...p, ratio: 0, pass: false, error: "cor desconhecida" };
    const r = ratio(colors[p.fg], colors[p.bg]);
    return { ...p, ratio: r, pass: r >= MIN[p.kind] };
  });
}
