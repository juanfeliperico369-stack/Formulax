/* Punto de Fuga · taller/piezas.mjs <carpeta> — saca del juego los carros y edificios para armar las escenas de la novela con ellos */
import { writeFileSync } from 'node:fs';
import { crearAuto } from '../src/mundo/autos.js';
import { crearPersona } from '../src/mundo/gente.js';
import { hornear } from '../src/mundo/ciudad.js';
import { edificio, arboles } from '../src/mundo/decorado.js';
import { azar } from '../src/nucleo/util.js';
const sal = process.argv[2], escribe = (n, a) => writeFileSync(`${sal}/${n}.json`, JSON.stringify({ p: Array.from(a.position.array, x => +x.toFixed(4)), n: Array.from(a.normal.array, x => +x.toFixed(3)), c: Array.from(a.color.array, x => +x.toFixed(3)), t: Array.from(a.tipo.array) }));
const auto = (n, forma, c1, c2 = c1) => escribe(n, hornear(crearAuto({ forma, color: c1 }, { c1, c2 })).attributes);
auto('sedan', 'sedan', 0x3a3f48); auto('compacto', 'compacto', 0x9a958c, 0x2f5a50); auto('cupe', 'cupe', 0x7a1f1c); auto('super', 'super', 0x23262e); auto('clasico', 'clasico', 0x2f4a66); auto('camioneta', 'camioneta', 0x15161a); auto('formula', 'formula', 0x8a5a24, 0x1c1c20); auto('formula2', 'formula', 0x2a4a44, 0xb8b0a0); auto('stock', 'stock', 0x8e2620, 0xd8d2c6); auto('moto', 'moto', 0x3a3f48);
escribe('persona', hornear(crearPersona({ ropa: 0x2a2c32 })).attributes);
const ciudad = (n, b, L) => { const m = edificio(L, b, {}, azar(n)); escribe(n, m[0].geometry.attributes); }, r = azar('escena'), fila = (z, k, alto, w = 14) => Array.from({ length: k }, (_, i) => ({ x: (i - (k - 1) / 2) * (w + 1), y: 0, z, w, d: 12, h: r.entre(...alto), g: 0, c: r.de([0x6a4a40, 0x5a5a62, 0x7a6a58, 0x4a5058, 0x84705e]), r: r() }));
ciudad('torres', 'rascacielos', [...fila(0, 14, [25, 80]), ...fila(-20, 14, [50, 120])]); ciudad('casas', 'casa', fila(0, 12, [6, 11], 11)); ciudad('ladrillo', 'ladrillo', fila(0, 12, [8, 22], 12)); ciudad('calle', 'ladrillo', [...fila(0, 1, [14, 15])]);
