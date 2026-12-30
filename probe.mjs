import { chromium } from 'playwright';
const browser = await chromium.launch({ headless: false, args: ['--disable-blink-features=AutomationControlled','--no-sandbox'] });
const ctx = await browser.newContext({ locale: 'es-ES', timezoneId: 'Europe/Madrid', viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();
console.log('UA', await page.evaluate(() => navigator.userAgent));
await page.goto('https://www.subdivx.com/', { waitUntil: 'domcontentloaded', timeout: 60000 });
let state = null;
for (let i = 0; i < 45; i++) {
  await page.waitForTimeout(1000);
  state = await page.evaluate(() => document.querySelector('#vs')?.textContent || document.title);
  if (i % 5 === 0) console.log('STATE', i, state);
  if (/^v\d/.test(state || '')) break;
}
console.log('FINAL', state);
if (/^v\d/.test(state || '')) {
  const out = await page.evaluate(async () => {
    const vs = document.querySelector('#vs').textContent.trim();
    const version = vs.replace(/^v/, '').replace(/\./g, '');
    const tok = JSON.parse(await (await fetch('/inc/gt.php?gt=1')).text()).token;
    const form = new URLSearchParams({ tabla: 'resultados', filtros: '', ['buscar' + version]: 'The Kardashians S02E09', token: tok });
    const r = await fetch('/inc/ajax.php', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest' }, body: form });
    const t = await r.text();
    return { version, status: r.status, text: t.slice(0, 800) };
  });
  console.log('RESULT', JSON.stringify(out));
}
const ip = await page.evaluate(async () => { try { return await (await fetch('https://api.ipify.org?format=json')).text(); } catch (e) { return 'ERR ' + e.message; } });
console.log('IP', ip);
await browser.close();
