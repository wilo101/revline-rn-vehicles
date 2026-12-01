import {build} from 'esbuild';
import fs from 'fs';
fs.mkdirSync('preview/out', {recursive: true});
await build({
  entryPoints: ['preview/entry.tsx'], bundle: true, outfile: 'preview/out/app.js', platform: 'browser',
  alias: {'react-native': 'react-native-web', 'react-native-encrypted-storage': './preview/stub-secure.js'},
  loader: {'.png': 'dataurl', '.jpg': 'dataurl', '.ttf': 'dataurl'},
  define: {'process.env.NODE_ENV': '"production"', __DEV__: 'false', global: 'window'},
  resolveExtensions: ['.web.tsx', '.web.ts', '.tsx', '.ts', '.web.js', '.js'], logLevel: 'error',
});
const font = n => 'data:font/ttf;base64,' + fs.readFileSync(`assets/fonts/${n}.ttf`).toString('base64');
const faces = ['Bebas_400', 'Inter_400', 'Inter_500', 'Inter_600'].map(n => `@font-face{font-family:'${n}';src:url(${font(n)})}`).join('');
fs.writeFileSync('preview/out/index.html', `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>${faces}html,body{margin:0;background:#02040F;height:100%}#root{width:100vw;height:100vh}</style><div id=root></div><script src=app.js></script>`);
