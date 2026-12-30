/* Punto de Fuga · juego/catalogo.js — vehículos y cosméticos. Todo se consigue jugando: con chavos, con el nivel de la historia o con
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
/* las ligas de ahora: el primero y el último de cada una marcan de dónde a dónde llega; los demás salen de entrada() */
VEHICULOS.push(
  V('promesa', 'ascenso', 'formula', 0x5fa06a, 62, 17, 31, 27, 2.05, 0.3, 0, { nombre: 'Promesa', pinta: 'trompa' }),
  V('ascua', 'ascenso', 'formula', 0xe0524a, 72, 21, 36.5, 30.5, 2.1, 0.3, 19000, { nombre: 'Ascua', pinta: 'rayo' }),
  V('voltio', 'electrica', 'formula', 0x5fb8c8, 60, 21, 31, 26, 2.05, 0.35, 0, { nombre: 'Voltio', pinta: 'cola' }),
  V('silencio', 'electrica', 'formula', 0xf3ead6, 71, 26, 37, 29.5, 2.1, 0.35, 24000, { nombre: 'Silencio', pinta: 'banda' }),
  V('mulo', 'camion', 'camion', 0x3f8fb0, 44, 8.5, 19, 18, 1.45, 0.45, 0, { nombre: 'Mulo', pinta: 'banda' }),
  V('locomotora', 'camion', 'camion', 0xc8403a, 50, 11.5, 23.5, 21, 1.5, 0.5, 17000, { nombre: 'Locomotora', pinta: 'llamas', alero: 1 }),
  V('beduina', 'raid', 'raid', 0xc9a06a, 48, 13, 22, 22, 1.8, 0.95, 0, { nombre: 'Beduina', pinta: 'banda' }),
  V('camaleon', 'raid', 'raid', 0x7ab54a, 57, 17.5, 26.5, 25.5, 1.9, 1, 19500, { nombre: 'Camaleón', pinta: 'rayo' }),
  V('cerilla', 'arrancon', 'musculo', 0xe0524a, 78, 22, 24, 20, 1.3, 0.4, 0, { nombre: 'Cerilla', pinta: 'llamas', alero: 1 }),
  V('cohetera', 'arrancon', 'dragster', 0x5a3f8a, 118, 38, 30, 25, 1.1, 0.2, 32000, { nombre: 'Cohetera', pinta: 'rayo' }),
  V('marea', 'lancha', 'lancha', 0xe0524a, 33, 9, 9, 16, 1.15, 0.7, 0, { nombre: 'Marea' }),
  V('aguja', 'lancha', 'lancha', 0x3f6fc0, 41, 12.5, 11, 19, 1.3, 0.7, 21000, { nombre: 'Aguja', tipo: 'hidro' }),
);
/* las fábricas son inventadas: cada una tiene el carácter de su país y ninguna usa el nombre, el logo ni el modelo de una real */
export const FABRICAS = { coamo: ['Coamo', 'PR'], guayacan: ['Guayacán', 'CO'], jacaranda: ['Jacarandá', 'BR'], caldwell: ['Caldwell', 'US'], redfern: ['Redfern', 'US'], rossani: ['Rossani', 'IT'], torvaldi: ['Torvaldi', 'IT'], veltrini: ['Veltrini', 'IT'], falkner: ['Falkner', 'DE'], weissberg: ['Weissberg', 'DE'], brandauer: ['Brandauer', 'DE'], valois: ['Valois', 'FR'], chevrel: ['Chevrel', 'FR'], ashcombe: ['Ashcombe', 'GB'], wexley: ['Wexley', 'GB'], llevant: ['Llevant', 'ES'], nordahl: ['Nordahl', 'SE'], holmgren: ['Holmgren', 'SE'], dusek: ['Dušek', 'CZ'], lucerna: ['Lucerna', 'CH'], kazemori: ['Kazemori', 'JP'], okabe: ['Okabe', 'JP'], hanul: ['Hanul', 'KR'], yunhe: ['Yunhe', 'CN'], vayura: ['Vayura', 'IN'] };
const DECASA = { coamo: 'coqui vejigante quinta grillo gaviota alcatraz cometa marea', guayacan: 'arriero chicharra paramo', jacaranda: 'arrabal guapo', caldwell: 'abuelo condesa toro trueno cerilla locomotora', redfern: 'mazorca cohetera', llevant: 'salitre garbi esquina', kazemori: 'marejada nocturna camaleon', wexley: 'bohemia teorema promesa aguja', okabe: 'colibri candela', veltrini: 'centella avispa', valois: 'cobalto hipotesis desvelo ascua', nordahl: 'noctua ventisca silencio', rossani: 'axioma', brandauer: 'centuria', ashcombe: 'vigia', falkner: 'madrugada', lucerna: 'voltio', holmgren: 'mulo', dusek: 'beduina' };
for (const [c, l] of Object.entries(DECASA)) for (const id of l.split(' ')) VEHICULOS.find(v => v.id === id).casa = c;
/* clase · id, nombre, fábrica, silueta, color, qué tan arriba de su liga está (0 a 1), hacia dónde se inclina y sus medidas.
   sesgo: punta, arranque, freno y agarre en centésimas; molde: largo, ancho, alto, trompa, cabina, rueda (de -4 a 4) */
const ESCALA = Object.fromEntries([...new Set(VEHICULOS.map(v => v.clase))].map(c => { const l = VEHICULOS.filter(v => v.clase === c && !v.marca), k = ['vmax', 'ace', 'fre', 'agarre']; return [c, { a: l[0], b: Object.fromEntries(k.map(e => [e, Math.max(...l.map(v => v[e]))])), caro: Math.max(...l.map(v => v.precio)) }]; }));
const entrada = (clase, l) => l.map(([id, nombre, casa, forma, color, t, sesgo = [0, 0, 0, 0], molde = [0, 0, 0, 0, 0, 0], o = {}]) => { const { a, b, caro } = ESCALA[clase], n = (e, i) => Math.round(Math.min(b[e], (a[e] + (b[e] - a[e]) * t) * (1 + sesgo[i] / 100)) * 10) / 10, [largo, ancho, alto, trompa, cabina, rueda] = molde; return V(id, clase, forma, color, n('vmax', 0), n('ace', 1), n('fre', 2), n('agarre', 3), a.giro, a.der, Math.round((600 + caro * t ** 1.35) / 100) * 100, { nombre, casa, molde: { largo, ancho, alto, trompa, cabina, rueda }, ...o }); });
VEHICULOS.push(
  ...entrada('calle', [
    ['polca', 'Polca', 'chevrel', 'compacto', 0x6fb8d8, 0.08, [0, -2, 0, 3], [-3, -2, 1, 2, 1, -2]],
    ['nube', 'Nube', 'yunhe', 'compacto', 0xe8ecef, 0.22, [-4, 6, 0, 0], [1, 0, 2, 3, 2, 1], { pinta: 'dostonos', mudo: 1 }],
    ['caipora', 'Caipora', 'jacaranda', 'compacto', 0xe98a3c, 0.26, [0, 0, 0, 2], [0, 1, 0, 0, 0, 0], { alero: 1 }],
    ['peregrina', 'Peregrina', 'guayacan', 'todoterreno', 0x6a7a4a, 0.2, [-6, 0, 0, 0], [-2, -1, 1, -2, 0, 2]],
    ['sendero', 'Sendero', 'ashcombe', 'todoterreno', 0x2f5a48, 0.42, [-4, 2, 0, 0], [2, 1, 1, 0, 0, 1], { pinta: 'dostonos' }],
    ['haneul', 'Haneul', 'hanul', 'sedan', 0x8a94a8, 0.38, [0, 0, 0, 0], [2, 1, -2, 1, 0, 2]],
    ['pastora', 'Pastora', 'nordahl', 'familiar', 0x5a7a94, 0.46, [0, 0, 5, 0], [2, 0, 0, 0, 0, 0]],
    ['duende', 'Duende', 'wexley', 'descapotado', 0x3f8a4f, 0.5, [-5, 2, 2, 5], [-3, -1, -1, 1, 0, -1]],
    ['halden', 'Halden', 'brandauer', 'compacto', 0x3c62a8, 0.6, [0, 4, 0, 0], [2, 2, -1, 0, 0, 2], { alero: 1, pinta: 'banda' }],
    ['kanzler', 'Kanzler', 'weissberg', 'sedan', 0x2b2f36, 0.66, [4, -2, 0, -2], [4, 2, 0, -1, -1, 2]],
    ['bisonte', 'Bisonte', 'redfern', 'camioneta', 0x9a3a2c, 0.56, [0, 6, 0, -4], [4, 3, 1, -3, 0, 3]],
    ['mostrenco', 'Mostrenco', 'caldwell', 'musculo', 0x2f7a4a, 0.78, [2, 5, -3, -4], [2, 2, -1, -1, -2, 1], { pinta: 'doble', alero: 1 }],
    ['hachi', 'Hachi', 'kazemori', 'cupe', 0xf3ead6, 0.58, [-4, 0, 0, 4], [-1, -1, 1, 0, -1, -1], { pinta: 'dostonos' }],
    ['shiranui', 'Shiranui', 'kazemori', 'sedan', 0x2f5fc0, 0.84, [-2, 4, 0, 2], [0, 2, 0, 0, 0, 2], { alero: 3 }],
    ['scherzo', 'Scherzo', 'brandauer', 'cupe', 0xc4c4d0, 0.88, [0, 0, 2, 0], [1, 1, 0, -2, -1, 2], { alero: 1 }],
    ['arashi', 'Arashi', 'kazemori', 'cupe', 0xf28a2e, 1, [0, 0, 0, 0], [2, 2, -1, 2, -2, 2], { alero: 3 }]]),
  ...entrada('clasico', [
    ['butaca', 'Butaca', 'chevrel', 'compacto', 0xd8c89a, 0.05, [-6, 0, 0, 4], [-2, -3, 2, -3, 1, -1]],
    ['topillo', 'Topillo', 'veltrini', 'compacto', 0xe8d8b0, 0.1, [-8, 0, 0, 6], [-4, -4, 1, 1, 1, -3], { pinta: 'dostonos' }],
    ['jibaro', 'Jíbaro', 'redfern', 'camioneta', 0x4f7a5a, 0.28, [0, 2, 0, -2], [-1, -1, 0, -4, 1, 0], { pinta: 'dostonos' }],
    ['flamenca', 'Flamenca', 'caldwell', 'clasico', 0xf2a0a8, 0.42, [2, 0, -4, -4], [4, 3, -1, -3, 0, 0], { pinta: 'dostonos' }],
    ['serenata', 'Serenata', 'veltrini', 'descapotado', 0xc8202c, 0.52, [0, 0, 0, 3], [-1, 0, 0, 0, 0, 0]],
    ['marquesa', 'Marquesa', 'ashcombe', 'clasico', 0x1f3a34, 0.62, [0, -2, 3, 0], [3, 0, 1, -4, -2, 1]],
    ['alba', 'Alba', 'weissberg', 'cupe', 0xc8ccd4, 0.88, [2, 0, 0, 0], [0, -1, 1, -1, -2, 1]],
    ['torera', 'Torera', 'torvaldi', 'cuna', 0xf4c21c, 1, [0, 0, 0, 0], [-1, 0, 0, 0, 0, 0]]]),
  ...entrada('moto', [
    ['vayu', 'Vayú', 'vayura', 'moto', 0x3a6a5a, 0.08, [0, 0, 0, 0], [0, 0, 1, 0, 0, 1], { tipo: 'chopper' }],
    ['errante', 'Errante', 'caldwell', 'moto', 0x22252c, 0.3, [2, 0, -3, -4], [4, 1, -1, 0, 0, 2], { tipo: 'chopper', pinta: 'llamas' }],
    ['kaminari', 'Kaminari', 'okabe', 'moto', 0x5fa8e0, 0.36, [-6, 8, 0, 2], [0, -1, 2, 0, 0, 3], { tipo: 'trocha' }],
    ['boreas', 'Bóreas', 'brandauer', 'moto', 0xe8ecef, 0.6, [0, 0, 4, 0], [2, 1, 1, 0, 0, 2], { pinta: 'banda' }],
    ['kitsune', 'Kitsune', 'okabe', 'moto', 0x4fc04a, 0.82, [0, 2, 0, 0], [0, 0, 0, 0, 0, 1], { pinta: 'rayo' }],
    ['fulmine', 'Fulmine', 'veltrini', 'moto', 0xd8202c, 1, [0, 0, 0, 0], [1, 1, 0, 0, 0, 2]]]),
  ...entrada('lujo', [
    ['avenida', 'Avenida', 'ashcombe', 'sedan', 0x3a2436, 0.04, [0, -6, 0, -4], [4, 3, 2, -4, -1, 3], { pinta: 'dostonos' }],
    ['arzobispo', 'Arzobispo', 'ashcombe', 'cupe', 0x4a5a52, 0.2, [0, 0, 0, 0], [3, 2, 0, -2, -3, 2]],
    ['kurve', 'Kurve', 'falkner', 'cupe', 0xc0c4cc, 0.36, [-3, 4, 4, 3], [0, 1, -1, 2, 2, 0], { alero: 1 }],
    ['novillo', 'Novillo', 'torvaldi', 'super', 0x8ac83a, 0.42, [0, 0, 0, 0], [-1, 1, -1, 3, 0, 0]],
    ['fiamma', 'Fiamma', 'rossani', 'super', 0xd01c24, 0.5, [0, 0, 0, 2], [0, 0, 0, 0, 0, 0]],
    ['tsuki', 'Tsuki', 'kazemori', 'super', 0xe8e8f0, 0.54, [-2, 0, 2, 2], [-1, 0, 0, 1, 0, 0], { alero: 1 }],
    ['xaloc', 'Xaloc', 'llevant', 'super', 0xe9a53c, 0.6, [0, 2, 0, 0], [-2, 1, -2, 2, 1, 0], { pinta: 'doble' }],
    ['relente', 'Relente', 'yunhe', 'super', 0x6fd0c0, 0.68, [-3, 10, 0, 0], [2, 1, 0, 3, 1, 0], { mudo: 1 }],
    ['astado', 'Astado', 'torvaldi', 'cuna', 0xff7a1c, 0.74, [2, 0, 0, 0], [1, 2, 0, 1, 0, 0], { alero: 2 }],
    ['papaya', 'Papaya', 'wexley', 'super', 0xff8a2a, 0.8, [0, 2, 3, 2], [0, 0, -1, 2, 1, 0], { pinta: 'cola' }],
    ['emperatriz', 'Emperatriz', 'valois', 'super', 0x1f3f8a, 0.9, [5, 0, 0, -2], [1, 3, 0, -2, -1, 3], { pinta: 'dostonos' }],
    ['corsara', 'Corsara', 'rossani', 'super', 0xb8101c, 0.93, [0, 0, 0, 2], [2, 2, -2, 2, 1, 0], { alero: 1, pinta: 'banda' }],
    ['sturm', 'Sturm', 'falkner', 'super', 0xe8ecef, 0.96, [-2, 0, 3, 3], [0, 2, -1, 1, 1, 0], { alero: 3, pinta: 'trompa' }],
    ['boreal', 'Boreal', 'nordahl', 'super', 0xe4e0d4, 1, [2, 2, 0, 0], [1, 2, -2, 3, 2, 0], { alero: 2 }]]),
  ...entrada('stock', [
    ['potrillo', 'Potrillo', 'redfern', 'stock', 0x2f7a4a, 0.3, [0, 0, 0, 0], [0, 0, 1, -1, 0, 0], { pinta: 'cola' }],
    ['bravio', 'Bravío', 'caldwell', 'stock', 0xe98a3c, 0.58, [0, 2, 0, 0], [1, 1, 0, -2, 0, 0], { pinta: 'llamas' }],
    ['ronin', 'Ronin', 'kazemori', 'stock', 0xf3ead6, 0.82, [0, 0, 0, 2], [0, 0, -1, 2, 0, 0], { pinta: 'rayo' }]]),
  ...entrada('formula', [
    ['conjetura', 'Conjetura', 'valois', 'formula', 0x3f8fe0, 0.28, [0, 0, 0, 0], [1, 0, 0, 1, 0, 0], { pinta: 'cola' }],
    ['integral', 'Integral', 'ashcombe', 'formula', 0x1f5a48, 0.44, [0, 0, 0, 0], [2, 1, 0, 0, 0, 0], { pinta: 'banda' }],
    ['corolario', 'Corolario', 'lucerna', 'formula', 0x5fd08a, 0.58, [0, 0, 0, 0], [0, 0, 0, 2, 0, 0], { pinta: 'dostonos' }],
    ['lema', 'Lema', 'wexley', 'formula', 0xff8a2a, 0.74, [0, 0, 0, 2], [1, 0, 0, 3, 0, 0], { pinta: 'trompa' }],
    ['postulado', 'Postulado', 'weissberg', 'formula', 0xb8c0c8, 0.86, [1, 0, 0, 0], [3, 0, 0, 1, 0, 0], { pinta: 'rayo' }],
    ['paradoja', 'Paradoja', 'brandauer', 'formula', 0x1c2c5a, 0.97, [0, 0, 0, 0], [2, 1, 0, 2, 0, 0], { pinta: 'cola' }]]),
  ...entrada('avion', [
    ['tijereta', 'Tijereta', 'dusek', 'avion', 0xf4c534, 0.2, [-6, 0, 0, 8], [-1, 0, 0, 0, 0, 0], { tipo: 'biplano', pinta: 'banda' }],
    ['rabihorcado', 'Rabihorcado', 'llevant', 'avion', 0x23283a, 0.6, [0, 0, 0, 0], [2, 1, 0, 0, 0, 0], { pinta: 'trompa' }],
    ['vencejo', 'Vencejo', 'valois', 'avion', 0x3f8fe0, 0.9, [2, 0, 0, 0], [1, -1, 0, 0, 0, 0], { pinta: 'rayo' }]]),
  ...entrada('resistencia', [
    ['lechuza', 'Lechuza', 'caldwell', 'gt', 0xf4c534, 0.12, [3, 0, 0, -2], [3, 1, 0, -3, -2, 0], { alero: 2, pinta: 'doble' }],
    ['trasnocho', 'Trasnocho', 'ashcombe', 'gt', 0x4fb08a, 0.2, [0, 0, 2, 0], [2, 0, 0, -1, -2, 0], { alero: 2, pinta: 'cola' }],
    ['buho', 'Búho', 'falkner', 'gt', 0xf3ead6, 0.28, [-2, 0, 3, 3], [-1, 0, 0, 2, 2, 0], { alero: 3, pinta: 'trompa' }],
    ['sereno', 'Sereno', 'kazemori', 'prototipo', 0xe0524a, 0.72, [0, 0, 0, 0], [0, 0, 1, 0, 0, 0], { alero: 1, pinta: 'cola' }],
    ['centinela', 'Centinela', 'rossani', 'prototipo', 0xd01c24, 0.86, [0, 0, 0, 2], [1, 0, -1, 1, 1, 0], { alero: 2, pinta: 'banda' }],
    ['insomnio', 'Insomnio', 'weissberg', 'prototipo', 0xc0c4cc, 0.95, [2, 0, 0, 0], [2, 1, -1, 2, 0, 0], { alero: 1, pinta: 'dostonos' }]]),
  ...entrada('rally', [
    ['escarcha', 'Escarcha', 'nordahl', 'rali', 0x8ab8d8, 0.3, [0, 0, 0, 2], [2, 0, 0, 0, 0, 0], { pinta: 'cola' }],
    ['liebre', 'Liebre', 'dusek', 'rali', 0x4fa04a, 0.42, [0, 2, 0, 0], [0, 0, 0, 0, 0, 0], { pinta: 'dostonos' }],
    ['lupino', 'Lupino', 'veltrini', 'rali', 0xf3ead6, 0.62, [0, 0, 0, 3], [-2, 1, -1, 0, 0, 0], { pinta: 'doble' }],
    ['kodama', 'Kodama', 'kazemori', 'rali', 0x24408a, 0.82, [0, 0, 0, 0], [1, 1, 0, 0, 0, 1], { pinta: 'rayo' }],
    ['tabano', 'Tábano', 'chevrel', 'rali', 0xc8202c, 0.94, [0, 2, 0, 0], [-1, 2, 0, 1, 0, 0], { pinta: 'trompa' }]]),
  ...entrada('turismo', [
    ['vendaval', 'Vendaval', 'chevrel', 'turismo', 0xf4c534, 0.34, [-2, 2, 0, 2], [-2, 0, 1, 0, 1, 0], { alero: 1, pinta: 'cola' }],
    ['hansu', 'Hansu', 'hanul', 'turismo', 0x5fb8d8, 0.52, [0, 0, 0, 0], [-1, 0, 0, 0, 0, 0], { alero: 2, pinta: 'rayo' }],
    ['sajonia', 'Sajonia', 'brandauer', 'turismo', 0xe8ecef, 0.74, [0, 0, 0, 2], [0, 1, 0, 0, 0, 0], { alero: 2, pinta: 'banda' }],
    ['relevo', 'Relevo', 'weissberg', 'turismo', 0x22252c, 0.9, [2, 0, 0, 0], [2, 1, -1, 0, -1, 1], { alero: 3, pinta: 'dostonos' }]]),
  ...entrada('kart', [
    ['pulga', 'Pulga', 'rossani', 'kart', 0xc8202c, 0.4, [-2, 0, 0, 5], [-1, 0, 0, 0, 0, 0], { pinta: 'banda' }],
    ['chispa', 'Chispa', 'okabe', 'kart', 0x4f8fe0, 0.8, [2, 0, 0, 0], [0, 0, 0, 2, 0, 0], { pinta: 'rayo' }]]),
  ...entrada('ascenso', [
    ['peldano', 'Peldaño', 'rossani', 'formula', 0xd01c24, 0.34, [0, 0, 0, 0], [0, 0, 0, 0, 0, 0], { pinta: 'cola' }],
    ['debut', 'Debut', 'falkner', 'formula', 0xf4c534, 0.68, [0, 0, 0, 0], [1, 0, 0, 1, 0, 0], { pinta: 'dostonos' }]]),
  ...entrada('electrica', [
    ['calambre', 'Calambre', 'kazemori', 'formula', 0xe0524a, 0.36, [0, 0, 0, 0], [0, 0, 0, 1, 0, 0], { pinta: 'trompa' }],
    ['dinamo', 'Dínamo', 'brandauer', 'formula', 0x2f5fc0, 0.72, [0, 0, 0, 0], [1, 1, 0, 0, 0, 0], { pinta: 'rayo' }]]),
  ...entrada('camion', [
    ['buey', 'Buey', 'dusek', 'camion', 0xf4c534, 0.36, [0, 0, 0, 0], [0, 0, 1, 0, 0, 0], { pinta: 'dostonos' }],
    ['mastodonte', 'Mastodonte', 'weissberg', 'camion', 0x22252c, 0.72, [0, 0, 0, 0], [1, 1, 0, 0, 0, 0], { pinta: 'cola', alero: 1 }]]),
  ...entrada('raid', [
    ['alacran', 'Alacrán', 'redfern', 'raid', 0xe0524a, 0.38, [2, 0, 0, -2], [2, 1, 0, 0, 0, 1], { pinta: 'llamas' }],
    ['harmatan', 'Harmatán', 'chevrel', 'raid', 0x3f8fb0, 0.72, [0, 0, 0, 2], [-1, 0, 0, 1, 0, 0], { pinta: 'dostonos' }]]),
  ...entrada('arrancon', [
    ['fosforo', 'Fósforo', 'redfern', 'dragster', 0xf4c534, 0.4, [0, 0, 0, 0], [-2, 0, 0, 0, 0, 0], { pinta: 'banda' }],
    ['polvora', 'Pólvora', 'caldwell', 'dragster', 0xc8202c, 0.74, [0, 0, 0, 0], [0, 0, 0, 0, 0, 0], { pinta: 'llamas' }]]),
  ...entrada('lancha', [
    ['pelicano', 'Pelícano', 'coamo', 'lancha', 0x5fb8c8, 0.16],
    ['picua', 'Picúa', 'caldwell', 'lancha', 0xf4c534, 0.38, [0, 0, 0, 0], [2, -1, 0, 0, 0, 0]],
    ['tiburona', 'Tiburona', 'veltrini', 'lancha', 0xe0524a, 0.7, [0, 0, 0, 0], [0, 0, 0, 0, 0, 0], { tipo: 'hidro' }]]),
);
export const deClase = c => Object.values(DE).filter(v => v.clase === c); /* los de fábrica y los propios */
export const CLASES = ['calle', 'clasico', 'moto', 'lujo', 'stock', 'formula', 'avion', 'resistencia', 'rally', 'turismo', 'kart', 'ascenso', 'electrica', 'camion', 'raid', 'arrancon', 'lancha']; /* se añade siempre al final: los códigos de diseño guardan la posición */
export const DE = Object.fromEntries(VEHICULOS.map(v => [v.id, v]));
export const PRIMERO = { calle: 'coqui', clasico: 'abuelo', moto: 'chicharra', lujo: 'garbi', stock: 'toro', formula: 'teorema', avion: 'gaviota', resistencia: 'vigia', rally: 'arrabal', turismo: 'esquina', kart: 'grillo', ascenso: 'promesa', electrica: 'voltio', camion: 'mulo', raid: 'beduina', arrancon: 'cerilla', lancha: 'marea' };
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
export const MARCAS = ['primerax', 'diezx', 'cienx', 'milx', 'limpio', 'podio', 'derrape', 'fuga', 'aire', 'notas', 'mundo', 'equis', 'tesoros', 'infinito', 'final', 'otro', 'molde', 'equipo', 'mundial'];
