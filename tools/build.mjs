// Bundles the whole game into one double-clickable HTML file. --serve runs a dev server that rebundles on every load.
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
const root = path.resolve(import.meta.dirname, '..'), types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png' };
const js = async (entry, minify) => (await build({ entryPoints: [path.join(root, 'src', entry)], bundle: true, write: false, format: 'iife', target: 'es2022', minify, conditions: ['production'], logLevel: 'warning', define: minify ? { DEV: 'false', 'globalThis.__bot': 'undefined', 'globalThis.__fly': 'undefined', 'globalThis.__fast': 'undefined', 'globalThis.__seed': 'undefined' } : { DEV: 'true' }, loader: { '.woff2': 'dataurl' } })).outputFiles[0].text;
if (process.argv.includes('--serve')) {
  const port = process.env.PORT || 5194;
  http.createServer(async (q, r) => {
    const u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    try {
      if (u.startsWith('/dev/')) { const t = await js(path.basename(u), false); r.writeHead(200, { 'content-type': 'text/javascript', 'cache-control': 'no-store' }); return r.end(t); }
      const f = path.join(root, u.endsWith('/') ? u + 'index.html' : u); if (!f.startsWith(root + path.sep) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(r);
    } catch (e) { r.writeHead(500); r.end(`console.error(${JSON.stringify(String(e))})`); }
  }).listen(port, '127.0.0.1', () => console.log(`Wrenlight: http://localhost:${port}/`));
} else {
  const read = f => fs.readFileSync(path.join(root, f), 'utf8'), font = f => `data:font/woff2;base64,${fs.readFileSync(path.join(root, 'node_modules/@fontsource', f)).toString('base64')}`, code = (await js('main.js', true)).replaceAll('</script', '<\\/script');
  const css = read('src/style.css').replace(/url\("?\/node_modules\/@fontsource\/([^")]+)"?\)/g, (_, f) => `url(${font(f)})`);
  const html = read('index.html').replace('<link rel="stylesheet" href="src/style.css">', () => `<style>${css}</style>`).replace('<script src="/dev/main.js"></script>', () => `<script>${code}</script>`);
  const notices = '<!--\nWrenlight. Built with Excalibur and the IM Fell fonts.\n\n' + ['excalibur.md', 'im-fell-dw-pica.txt', 'im-fell-double-pica.txt'].map(f => read('vendor/licenses/' + f)).join('\n\n').replace(/-{2,}/g, '') + '\n-->', out = html.replace('<body>', () => notices + '\n<body>');
  fs.mkdirSync(path.join(root, 'dist'), { recursive: true }); fs.writeFileSync(path.join(root, 'dist/wrenlight.html'), out); fs.writeFileSync(path.join(root, 'dist/index.html'), out); console.log('dist/wrenlight.html', (html.length / 1e6).toFixed(2) + ' MB');
}
