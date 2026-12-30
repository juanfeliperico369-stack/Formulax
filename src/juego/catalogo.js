/* Fórmula X · juego/catalogo.js — vehículos y cosméticos. Todo se consigue jugando: con chavos, con el nivel de la historia o con
   una marca. Quien compra se salta la espera, nada más. Los nombres propios no se traducen. */
/* vmax m/s · ace · fre · agarre · giro · der (qué tanto se deja llevar de lado) */
const V = (id, clase, forma, color, vmax, ace, fre, agarre, giro, der, precio, o = {}) => ({ id, clase, forma, color, vmax, ace, fre, agarre, giro, der, precio, ...o });
export const VEHICULOS = [
  V('coqui', 'calle', 'compacto', 0x5fb56a, 41, 10, 21, 19, 1.9, 0.5, 0, { nombre: 'Coquí' }),
  V('salitre', 'calle', 'sedan', 0x4f8fb0, 45, 11, 22, 19.5, 1.7, 0.55, 1200, { nombre: 'Salitre' }),
  V('vejigante', 'calle', 'musculo', 0xe0524a, 51, 14, 21, 18.5, 1.6, 0.85, 3200, { nombre: 'Vejigante', pinta: 'doble' }),
  V('marejada', 'calle', 'cupe', 0x3f9aa8, 50, 13.5, 24, 21.5, 1.85, 0.8, 5200, { nombre: 'Marejada', alero: 1 }),
  V('quinta', 'calle', 'sedan', 0xf4c534, 48, 12.5, 23, 20.5, 1.75, 0.65, 4200, { nombre: 'Quinta', taxi: 1, pinta: 'cola' }),
  V('arriero', 'calle', 'camioneta', 0xb5653a, 45, 13, 22, 20, 1.6, 0.6, 3800, { nombre: 'Arriero' }),
  V('nocturna', 'calle', 'cupe', 0x5a3f8a, 55, 15, 26, 23, 1.85, 0.9, 9800, { nombre: 'Nocturna', alero: 2, pinta: 'llamas' }),
  V('abuelo', 'clasico', 'clasico', 0x7fc0b8, 44, 10.5, 19, 17.5, 1.55, 0.75, 0, { nombre: 'Abuelo', pinta: 'dostonos' }),
  V('bohemia', 'clasico', 'descapotado', 0xc8403a, 47, 12, 20, 18.5, 1.8, 0.8, 5600, { nombre: 'Bohemia' }),
  V('condesa', 'clasico', 'musculo', 0x2f4f7a, 52, 13, 21, 19, 1.6, 0.75, 9400, { nombre: 'Condesa', pinta: 'banda' }),
  V('chicharra', 'moto', 'moto', 0x7ab54a, 43, 13, 21, 20, 2.1, 0.35, 0, { nombre: 'Chicharra' }),
  V('colibri', 'moto', 'moto', 0xd8433c, 50, 16, 23, 22, 2.1, 0.4, 5200, { nombre: 'Colibrí' }),
  V('centella', 'moto', 'moto', 0xf4c534, 58, 19, 25, 24, 2.0, 0.45, 12500, { nombre: 'Centella', pinta: 'trompa' }),
  V('garbi', 'lujo', 'super', 0xe98a3c, 61, 17, 29, 25, 1.8, 0.7, 0, { nombre: 'Garbí' }),
  V('cobalto', 'lujo', 'super', 0x2f5fc0, 65, 18.5, 31, 26.5, 1.85, 0.65, 14000, { nombre: 'Cobalto', alero: 1 }),
  V('noctua', 'lujo', 'super', 0x2a2436, 70, 21, 33, 28.5, 1.85, 0.7, 26000, { nombre: 'Noctua', alero: 2, pinta: 'rayo' }),
  V('toro', 'stock', 'stock', 0xd8433c, 74, 13, 22, 23, 1.35, 0.4, 0, { nombre: 'Toro Manso', pinta: 'banda' }),
  V('trueno', 'stock', 'stock', 0x3c62a8, 77, 14, 23, 24, 1.35, 0.4, 13000, { nombre: 'Trueno Viejo', pinta: 'trompa' }),
  V('mazorca', 'stock', 'stock', 0xf4c534, 80, 15, 24, 25, 1.4, 0.45, 22000, { nombre: 'Mazorca', pinta: 'tablero' }),
  V('teorema', 'formula', 'formula', 0x2f8f6a, 77, 22, 38, 31, 1.95, 0.25, 0, { nombre: 'Teorema' }),
  V('axioma', 'formula', 'formula', 0xc8403a, 81, 24, 40, 33, 2.0, 0.25, 21000, { nombre: 'Axioma', pinta: 'trompa' }),
  V('hipotesis', 'formula', 'formula', 0x3f6fc0, 84, 26, 43, 35, 2.0, 0.25, 34000, { nombre: 'Hipótesis', pinta: 'rayo' }),
  V('equis', 'formula', 'formula', 0x15131c, 88, 28, 46, 37, 2.05, 0.3, 0, { nombre: 'X', pinta: 'pizarron', marca: 'final' }),
  V('grillo', 'kart', 'kart', 0x7ab54a, 28, 9, 16, 19, 2.5, 0.35, 0, { nombre: 'Grillo' }),
  V('avispa', 'kart', 'kart', 0xf4c534, 31, 10.5, 18, 20.5, 2.5, 0.35, 2800, { nombre: 'Avispa', pinta: 'tablero' }),
  V('candela', 'kart', 'kart', 0xe0524a, 34, 12, 20, 22, 2.55, 0.4, 7200, { nombre: 'Candela', pinta: 'llamas' }),
  V('arrabal', 'rally', 'rali', 0x3f8fb0, 52, 15, 24, 23, 1.95, 0.95, 0, { nombre: 'Arrabal', pinta: 'cola' }),
  V('paramo', 'rally', 'camioneta', 0xc9813c, 55, 16.5, 25.5, 24.5, 1.85, 0.9, 9000, { nombre: 'Páramo', pinta: 'banda' }),
  V('ventisca', 'rally', 'rali', 0xf3ead6, 58, 18, 27, 26, 2.0, 1, 18000, { nombre: 'Ventisca', pinta: 'rayo', alero: 1 }),
  V('esquina', 'turismo', 'turismo', 0x2f8f6a, 62, 14.5, 27, 25, 1.7, 0.5, 0, { nombre: 'Esquina', pinta: 'trompa', alero: 1 }),
  V('guapo', 'turismo', 'turismo', 0xc8403a, 65, 15.5, 28.5, 26, 1.7, 0.55, 12000, { nombre: 'Guapo', pinta: 'mitad', alero: 2 }),
  V('centuria', 'turismo', 'turismo', 0x5a3f8a, 68, 16.5, 30, 27.5, 1.75, 0.5, 20000, { nombre: 'Centuria', pinta: 'doble', alero: 2 }),
  V('vigia', 'resistencia', 'gt', 0xe98a3c, 76, 18, 33, 29, 1.75, 0.35, 0, { nombre: 'Vigía', pinta: 'banda', alero: 2 }),
  V('desvelo', 'resistencia', 'prototipo', 0x3f6fc0, 82, 21, 37, 31.5, 1.85, 0.3, 24000, { nombre: 'Desvelo', pinta: 'trompa', alero: 1 }),
  V('madrugada', 'resistencia', 'prototipo', 0x2a2436, 86, 23, 40, 33.5, 1.9, 0.3, 36000, { nombre: 'Madrugada', pinta: 'rayo', alero: 2 }),
  V('gaviota', 'avion', 'avion', 0xf3ead6, 46, 10, 20, 20, 1.6, 0, 0, { nombre: 'Gaviota', pinta: 'banda' }),
  V('alcatraz', 'avion', 'avion', 0xe0524a, 52, 12, 22, 22, 1.7, 0, 8000, { nombre: 'Alcatraz', pinta: 'cola' }),
  V('cometa', 'avion', 'avion', 0x5a3f8a, 58, 14, 24, 25, 1.85, 0, 18000, { nombre: 'Cometa', pinta: 'llamas' }),
];
/* las lanchas de los muelles */
export const BOTES = [V('marea', 'lancha', 'lancha', 0xe0524a, 33, 9, 9, 16, 1.15, 0.7, 0, { nombre: 'Marea' }), V('pelicano', 'lancha', 'lancha', 0x5fb8c8, 33, 9, 9, 16, 1.15, 0.7, 0, { nombre: 'Pelícano' }), V('barracuda', 'lancha', 'lancha', 0xf4c534, 34, 9, 9, 16, 1.15, 0.7, 0, { nombre: 'Barracuda' })];
export const deClase = c => Object.values(DE).filter(v => v.clase === c); /* los de fábrica y los propios */
export const CLASES = ['calle', 'clasico', 'moto', 'lujo', 'stock', 'formula', 'avion', 'resistencia', 'rally', 'turismo', 'kart']; /* se añade siempre al final: los códigos de diseño guardan la posición */
export const DE = Object.fromEntries(VEHICULOS.map(v => [v.id, v]));
export const PRIMERO = { calle: 'coqui', clasico: 'abuelo', moto: 'chicharra', lujo: 'garbi', stock: 'toro', formula: 'teorema', avion: 'gaviota', resistencia: 'vigia', rally: 'arrabal', turismo: 'esquina', kart: 'grillo' };
/* las tres mejoras del taller; cada una tiene cinco pasos */
export const MEJORAS = { motor: { vmax: 0.014, ace: 0.03 }, frenos: { fre: 0.045 }, llantas: { agarre: 0.024 } };
export const precioMejora = (v, paso) => Math.round((400 + v.vmax * 14 + v.precio * 0.05) * (1 + paso * 0.7) / 50) * 50;
export function ficha(v, mejoras = {}) { const f = { vmax: v.vmax, ace: v.ace, fre: v.fre, agarre: v.agarre, giro: v.giro, der: v.der }; for (const [k, q] of Object.entries(MEJORAS)) for (const [c, p] of Object.entries(q)) f[c] *= 1 + p * (mejoras[k] || 0); return f; }

/* cosméticos: [id, precio, cómo se gana] — t3: al terminar la temporada 3; n40: al pasar el nivel 40; m:x marca */
const C = (tipo, lista) => lista.map(([id, precio, gana, dato]) => ({ id: tipo + '.' + id, tipo, precio, gana, dato }));
const PALETA = { coral: 0xff6f5b, turquesa: 0x3fb8b0, mostaza: 0xf4b92c, crema: 0xf6ead2, tinta: 0x1d1828, flamboyan: 0xe2372b, mango: 0xff9a2e, guayaba: 0xf2768e, mar: 0x2a6fb5, monte: 0x3f8a4f, ladrillo: 0xb85436, uva: 0x6a3f9a, limon: 0xc8dc3f, plata: 0xc4c4d0, cobre: 0xb87340, noche: 0x26345f, orquidea: 0xc75fc0, hielo: 0xbfe6ee, tabaco: 0x6f4a33, tiza: 0xffffff };
const pintura = Object.entries(PALETA);
export const COSAS = [
  ...C('color', pintura.map(([id, h], i) => [id, 150 + i * 60, i < 3 ? 'libre' : i % 3 ? null : 'n' + (i * 4), h])),
  ...C('segundo', pintura.map(([id, h], i) => [id, 120 + i * 40, i === 3 || i === 4 ? 'libre' : null, h])),
  ...C('pinta', [['lisa', 0, 'libre'], ['banda', 300, 'n5'], ['doble', 450, 'n12'], ['dostonos', 500, 'n17'], ['trompa', 550], ['cola', 550], ['rayo', 700, 't3'], ['mitad', 750], ['llamas', 900, 't2'], ['tablero', 1100, 't6'], ['plena', 1300, 't1'], ['vejigante', 1800, 't4'], ['pizarron', 2600, 't8']]),
  ...C('aro', [['liso', 0, 'libre'], ['estrella', 350, 'n8'], ['disco', 500], ['rayos', 650, 't5'], ['flor', 900], ['equis', 1600, 't9']]),
  ...C('tiza', [['blanca', 0, 'libre', 0xfffdf2], ['amarilla', 250, 'n6', 0xffd84a], ['coral', 350, null, 0xff7a66], ['celeste', 350, 'n25', 0x7ad8f0], ['verde', 450, null, 0x8ae07a], ['violeta', 600, 't7', 0xc08aff], ['roja', 800, 'm:cienx', 0xff4a3f]]),
  ...C('ropa', [['camisa', 0, 'libre', 0x2f5f7f], ['guayabera', 300, 'n3', 0xf6ead2], ['taller', 450, 'n14', 0x3a4a6a], ['cuero', 700, 't3', 0x2a1f24], ['mono', 900, 't6', 0xd8433c], ['ajedrez', 1200, null, 0xe8e8f0], ['campeon', 2400, 't9', 0xf4c534]]),
  ...C('pito', [['corto', 0, 'libre', 1], ['serenata', 400, 'n9', 2], ['barco', 500, 't2', 3], ['doble', 500, null, 4], ['campana', 700, 't5', 5], ['cohete', 900, 't8', 6]]),
  ...C('estilo', [['real', 0, 'libre', 5], ['comic', 0, 'libre', 0], ['pixel', 1500, 't1', 1], ['pizarra', 2000, 't2', 2], ['tinta', 2200, 't3', 3], ['plano', 2600, 't8', 4]]),
  ...C('tablero', [['tiza', 0, 'libre', '#fffdf2'], ['taxi', 400, 't3', '#ffd34a'], ['neon', 700, 't7', '#5df2e6'], ['coral', 400, null, '#ff8a76'], ['fosforo', 900, 't9', '#9dff7a']]),
];
export const COSA = Object.fromEntries(COSAS.map(c => [c.id, c]));
export const TIPOS = ['color', 'segundo', 'pinta', 'aro', 'tiza', 'ropa', 'pito', 'estilo', 'tablero'];
export const MARCAS = ['primerax', 'diezx', 'cienx', 'milx', 'limpio', 'podio', 'derrape', 'fuga', 'aire', 'notas', 'mundo', 'equis', 'tesoros', 'infinito', 'final', 'otro', 'molde', 'equipo'];
