// The game's painted effect sprites (public/art/ultimates) recoloured through Giratina's palettes: gradient maps
// keep each sprite's shading and only change its colours. Used for its claws, Aura Sphere and bursts.
import { loadImage } from './assets.js';

// Palettes, dark to light. Each maps a sprite's brightness onto Giratina's colours.
export const RAMPS = {
  dragon: [[16, 6, 34], [58, 30, 140], [112, 84, 250], [186, 168, 255], [246, 242, 255]],
  shadow: [[6, 3, 10], [34, 8, 20], [110, 16, 36], [214, 190, 196], [255, 248, 240]],
  crimson: [[6, 3, 10], [56, 6, 28], [163, 18, 47], [232, 40, 63], [255, 222, 228]],
  earth: [[28, 14, 6], [86, 52, 22], [164, 104, 46], [228, 168, 88], [255, 236, 190]],
  stone: [[22, 20, 24], [70, 64, 62], [130, 120, 108], [196, 186, 166], [246, 240, 226]],
  hex: [[10, 3, 18], [56, 18, 86], [146, 66, 206], [228, 158, 255], [255, 244, 255]],
  wisp: [[8, 18, 36], [34, 100, 172], [112, 204, 255], [214, 248, 255], [255, 255, 255]],
};

const NAMES = ['steel-cut', 'aura-sphere', 'aura-break', 'debris'];
const art = new Map(), tints = new Map();
let loading = null;
export function preloadGiratinaArt() {
  if (loading || typeof document === 'undefined' || typeof Image === 'undefined') return loading;
  loading = Promise.allSettled(NAMES.map(async name => {
    const image = await loadImage(`/art/ultimates/${name}.webp`);
    if (image?.naturalWidth) art.set(name, image);
  }));
  return loading;
}
export const hasArt = name => art.has(name);

// Giratina's shadow form (public/art/giratina-shadow.webp), drawn on white: the white and the violet pool under
// it are keyed out on load. Each
// pixel's alpha comes from how far it is from white, and its colour is un-mixed from the white behind it, so soft
// edges and the violet pool stay smooth.
let shadowArt = null, shadowLoading = null;
export function preloadShadowForm() {
  if (shadowLoading || typeof document === 'undefined' || typeof Image === 'undefined') return shadowLoading;
  shadowLoading = loadImage('/art/giratina-shadow.webp').then(image => {
    if (!image?.naturalWidth) return;
    const w = Math.round(image.naturalWidth / 2), h = Math.round(image.naturalHeight / 2);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(image, 0, 0, w, h);
    const data = x.getImageData(0, 0, w, h), p = data.data;
    // The image's violet pool (its bottom part) is cut out: there only the black body is kept.
    const poolTop = Math.round(h * 0.79) * w * 4;
    for (let i = 0; i < p.length; i += 4) {
      const a = 1 - Math.min(p[i], p[i + 1], p[i + 2]) / 255;
      if (a < 0.04) { p[i + 3] = 0; continue; }
      if (i >= poolTop && (p[i + 2] - p[i] > 18 || Math.max(p[i], p[i + 1], p[i + 2]) > 70)) { p[i + 3] = 0; continue; }
      for (let k = 0; k < 3; k++) p[i + k] = Math.max(0, Math.min(255, (p[i + k] - (1 - a) * 255) / a));
      p[i + 3] = Math.round(a * 255);
    }
    x.putImageData(data, 0, 0);
    shadowArt = c;
  }).catch(() => {});
  return shadowLoading;
}
export const shadowFormArt = () => shadowArt;

function tinted(name, ramp) {
  const key = `${name}:${ramp ?? ''}`;
  if (tints.has(key)) return tints.get(key);
  const image = art.get(name);
  if (!image) return null;
  if (!ramp) { tints.set(key, image); return image; }
  const c = document.createElement('canvas');
  c.width = image.naturalWidth; c.height = image.naturalHeight;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(image, 0, 0);
  const data = x.getImageData(0, 0, c.width, c.height), p = data.data, R = RAMPS[ramp];
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const t = Math.min(0.999, (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) / 255) * (R.length - 1), j = Math.floor(t), f = t - j;
    for (let k = 0; k < 3; k++) p[i + k] = R[j][k] + (R[j + 1][k] - R[j][k]) * f;
  }
  x.putImageData(data, 0, 0);
  tints.set(key, c);
  return c;
}

// Draws a (recoloured) effect sprite `width` world units wide, centred on x, with `lift` of its height above y.
// `reveal` (0…1) uncovers it along its own width, for slashes that are drawn on.
export function paintArt(ctx, name, ramp, x, y, width, { angle = 0, alpha = 1, lift = 0.5, flip = false, reveal = 1 } = {}) {
  const image = tinted(name, ramp);
  if (!image || width <= 0 || alpha <= 0 || reveal <= 0) return false;
  const iw = image.naturalWidth ?? image.width, ih = image.naturalHeight ?? image.height, height = width * ih / iw;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (flip) ctx.scale(-1, 1);
  ctx.globalAlpha *= alpha;
  ctx.imageSmoothingEnabled = false;
  const sw = iw * Math.min(1, reveal);
  ctx.drawImage(image, 0, 0, sw, ih, -width / 2, -height * lift, width * Math.min(1, reveal), height);
  ctx.restore();
  return true;
}
