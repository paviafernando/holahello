// Baja las imágenes Fluent Emoji 3D (MIT) que usa el curso y las guarda en img/<slug>.webp
const { execSync } = require('child_process');
const fs = require('fs'); const path = require('path');
const d = require('../js/data.js');
const slug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const g = require('../js/grammar.js');
const names = new Set([...d.UNITS.flatMap(u => [u.icon, ...u.words.map(w => w.img)]), ...Object.values(d.UI_IMG), ...g.GRAMMAR.map(x => x.icon), ...g.OPP.flatMap(o => [o[0][2], o[1][2]]), 'Bubbles', 'Brain', 'Graduation cap', 'Joystick', 'Left-right arrow', 'Hourglass done', 'Stopwatch']);
const tree = fs.readFileSync(process.argv[2], 'utf8').split('\n');
for (const n of names) {
  const out = path.join(__dirname, '..', 'img', slug(n) + '.webp');
  if (fs.existsSync(out)) continue;
  const p = tree.find(l => l.startsWith(`assets/${n}/3D/`)) || tree.find(l => l.startsWith(`assets/${n}/Default/3D/`));
  if (!p) { console.log('FALTA', n); continue; }
  const url = 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/' + p.split('/').map(encodeURIComponent).join('/');
  execSync(`curl -sfL "${url}" -o /tmp/e.png && ffmpeg -loglevel error -y -i /tmp/e.png -vf scale=192:192 -c:v libwebp -quality 82 "${out}"`);
}
console.log('ok', names.size);
