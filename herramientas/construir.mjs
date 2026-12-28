#!/usr/bin/env node
/* Fórmula X · herramientas/construir.mjs — todo el juego en un solo archivo que corre sin internet.
   Uso: node herramientas/construir.mjs [salida] [--edicion web|movil|descarga|pago] */
import { mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
export const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const version = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8')).version;
export async function construir(edicion = 'web') {
  if (!['web', 'movil', 'descarga', 'pago'].includes(edicion)) throw new Error('No hay una edición «' + edicion + '»');
  const lee = f => readFileSync(join(raiz, f), 'utf8'), arma = async (e, mas) => (await build({ entryPoints: [join(raiz, e)], bundle: true, minify: true, charset: 'utf8', write: false, target: ['chrome111', 'safari16', 'firefox115'], legalComments: 'none', loader: { '.woff2': 'dataurl' }, ...mas })).outputFiles[0].text;
  const js = (await arma('src/principal.js', { format: 'esm' })).replaceAll('</script', '<\\/script'), css = await arma('src/estilo.css', {}); let html = lee('index.html'); const cambia = (a, b) => { if (!html.includes(a)) throw new Error('index.html ya no trae: ' + a); html = html.replace(a, () => b); };
  cambia('<link rel="icon" href="src/icono.svg">', `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(lee('src/icono.svg').trim())}">${edicion === 'web' ? '<link rel="manifest" href="app.webmanifest"><link rel="apple-touch-icon" href="icono-512.png">' : ''}`);
  cambia('<link rel="stylesheet" href="src/estilo.css">', `<style>${css}</style><script>FX_EDICION=${JSON.stringify(edicion)};FX_VERSION=${JSON.stringify(version)}</script>`); cambia('<script type="module" src="./src/principal.js"></script>', `<script type="module">${js}</script>`);
  cambia('<!doctype html>', `<!doctype html>\n<!-- Fórmula X ${version} © 2026 OneZero · Infinite Tree. Lleva three.js (MIT, © 2010-2024 three.js authors) y las letras Londrina Solid, Balsamiq Sans, Jersey 10 y Kalam (SIL OFL 1.1). -->`); return html;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), i = a.indexOf('--edicion'), ed = i < 0 ? 'web' : a[i + 1], sal = resolve(a.find((x, k) => !x.startsWith('--') && k !== i + 1) || join(raiz, 'publicar'));
  const html = await construir(ed); mkdirSync(sal, { recursive: true }); writeFileSync(join(sal, 'index.html'), html); console.log(`✓ Fórmula X ${version} (${ed}) en ${sal}: ${(html.length / 1024).toFixed(0)} KB`);
}
