/* global Buffer */
// usage: [W=1280 H=800] [ACT=js] node portal/shoot.js "name=query" ...
const {spawn} = require('child_process'); const http = require('http'); const WebSocket = require('ws'); const fs = require('fs');
const jobs = process.argv.slice(2).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]);
const ch = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=9336', 'about:blank'], {stdio: 'ignore'});
const get = u => new Promise((res, rej) => http.get(u, r => {let d = ''; r.on('data', c => d += c); r.on('end', () => res(JSON.parse(d)));}).on('error', rej));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let tabs; for (let i = 0; i < 40; i++) {try {tabs = await get('http://127.0.0.1:9336/json'); break;} catch (e) {await sleep(250);}}
  const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.on('open', r));
  let id = 0; const pend = {}; ws.on('message', m => {const d = JSON.parse(m); if (d.id && pend[d.id]) pend[d.id](d.result);});
  const send = (method, params = {}) => new Promise(r => {const i = ++id; pend[i] = r; ws.send(JSON.stringify({id: i, method, params}));});
  await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', {width: +(process.env.W || 1280), height: +(process.env.H || 800), deviceScaleFactor: 1, mobile: false});
  fs.mkdirSync('docs/portal', {recursive: true});
  for (const [name, q] of jobs) {
    const [query, act] = q.split('@@');
    await send('Page.navigate', {url: 'file://' + process.cwd() + '/portal/dist/index.html?' + query}); await sleep(1200);
    if (act) { for (const a of act.split(';;')) { const r = await send('Runtime.evaluate', {returnByValue: true, expression: a}); await sleep(350); } }
    const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(`docs/portal/${name}.png`, Buffer.from(r.data, 'base64'));
  }
  ws.close(); ch.kill(); process.exit(0);
})();
