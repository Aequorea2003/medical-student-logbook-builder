// Resolves the colour theme from config.json -> {"theme": "purple"} or {"theme": {"strip": ["#..","#..","#..","#.."], ...optional overrides}}
const fs = require('fs'), path = require('path');
const presets = require('./themes.json');
const hex = h => h.replace('#', '').toUpperCase();
const mix = (h, t) => { const n = parseInt(hex(h), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v + (255 - v) * t)); return c.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase(); };
function resolve(theme) {
  if (!theme) return presets.blue;
  if (typeof theme === 'string') return presets[theme.toLowerCase()] || presets.blue;
  const base = theme.preset ? presets[theme.preset] : {};
  const s = theme.strip || base.strip || presets.blue.strip;
  const d = { strip: s, cover: s[0], heading: hex(s[1]), sub: hex(s[2]), accent: hex(s[2]), tint: mix(s[2], 0.85), tint3: mix(s[2], 0.7), line: mix(s[1], 0.7), coverText: mix(s[3], 0.4), coverSub: mix(s[3], 0.65) };
  return { ...d, ...base, ...theme, strip: s };
}
function config() {
  try { return JSON.parse(fs.readFileSync(path.resolve(process.env.LOGBOOK_CONFIG || './config.json'), 'utf8')); } catch (e) { return {}; }
}
function load() { return resolve(config().theme); }
module.exports = { resolve, load, config };
