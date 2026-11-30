// Émote « Bataille de polochons » : lancers, impacts, collision finale, pluie de plumes, sans erreur.
import { chromium, LAUNCH } from '../lib/pw.mjs';
import fs from 'fs';
const fakeDb = fs.readFileSync('fbtest/fake-firebase.js', 'utf8');
const b = await chromium.launch(LAUNCH);
const errs = [], W = ms => new Promise(r => setTimeout(r, ms));
const ok = (m, c) => console.log((c ? 'OK   ' : 'FAIL ') + m);
const C = 'PPPPPPPPPPPPPPPPPPPPPPPPPPPP';
await fetch('http://localhost:8123/__fakedb', { method: 'POST', body: JSON.stringify({ couples: { [C]: { meta: { couple: { a: 'Yanis', b: 'Sarah', style: 'partage' }, avatars: { a: { self: true }, b: { self: true } } } } } }) });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, ...(process.env.PF_VIDEO ? { recordVideo: { dir: 'video', size: { width: 390, height: 844 } } } : {}) });
await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: fakeDb }));
await ctx.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
await ctx.addInitScript(c => { try { localStorage.setItem('entre-nous:couple', c); localStorage.setItem('entre-nous:me', 'a'); localStorage.setItem('entre-nous:sfx', '0'); } catch (e) {} }, C);
const A = await ctx.newPage(); A.on('pageerror', e => errs.push(e.message)); await A.goto('http://localhost:8123/'); await W(1500);
await A.evaluate(() => { S.layer = null; S.obShown = true; render(true); Buddies.cancel(); Buddies.busy = true; Buddies.b.a.x = 120; Buddies.b.b.x = 260; Buddies.pillows(); });
const seen = {};
for (const [ms, name] of [[2300, '1'], [1300, '2'], [700, '3'], [450, '4'], [300, '5'], [900, '6']]) {
  await W(ms);
  Object.assign(seen, await A.evaluate(() => Object.fromEntries(['pf-fly', 'pf-feather', 'pf-pow', 'pf-ring', 'pf-rain', 'pf-onhead', 'pf-held'].map(c => [c, document.querySelectorAll('.' + c).length]).filter(([, n]) => n))));
  await A.screenshot({ path: `polochons-${name}.png`, clip: { x: 0, y: 844 - 330, width: 390, height: 330 } });
}
ok('effets vus : ' + JSON.stringify(seen), ['pf-fly', 'pf-feather', 'pf-pow', 'pf-ring', 'pf-rain', 'pf-onhead'].every(c => seen[c]));
await W(4000);
ok('la scène se termine et nettoie ses effets', await A.evaluate(() => !Buddies.busy && !document.querySelector('.pf-feather, .pf-rain, .pf-fly')));
console.log('errors', JSON.stringify(errs)); await ctx.close(); await b.close();
