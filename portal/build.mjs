import {build} from 'esbuild';
import fs from 'fs';
fs.mkdirSync('portal/dist', {recursive: true});
const r = await build({entryPoints: ['portal/app.ts'], bundle: true, write: false, platform: 'browser', format: 'iife', minify: true, loader: {'.jpg': 'dataurl'}, define: {'process.env.NODE_ENV': '"production"'}, logLevel: 'error'});
const font = n => 'data:font/ttf;base64,' + fs.readFileSync(`assets/fonts/${n}.ttf`).toString('base64');
const faces = [['Bebas Neue', 'Bebas_400', 400], ['Inter', 'Inter_400', 400], ['Inter', 'Inter_600', 600]].map(([f, n, w]) => `@font-face{font-family:'${f}';font-weight:${w};src:url(${font(n)})}`).join('');
fs.writeFileSync('portal/dist/index.html', `<!doctype html><html lang="en"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Revline portal</title><style>${faces}html,body{margin:0;height:100%}</style><div id=root></div><script>${r.outputFiles[0].text.replace(/<\/script/g, '<\\/script')}</script></html>`);
console.log('portal built', fs.statSync('portal/dist/index.html').size);
