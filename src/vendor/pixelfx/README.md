# pixelfx (vendored)

From https://github.com/patch-gg/pixelfx at commit 5294518 (12 Nov 2026), MIT License (see `LICENSE`, and `NOTICE.md`
for the code it adapts from Sprite Fusion and Hollow Crown). `core/` is copied whole; `fx/` holds only the effects the
game uses, unchanged. The game plays them through `src/pixel-fx.js` and never uses pixelfx's acts (hit-stops, shakes).
