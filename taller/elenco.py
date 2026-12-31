"""Punto de Fuga · taller/elenco.py — quién es cada quien, en medidas. Personas inventadas: ninguna copia a alguien real."""
ELENCO = {
 # Elías: 45 años, profesor. Cansancio y precisión.
 'E': dict(ancho=.97, menton=1.05, mentony=.15, quijada=1.0, hueco=.45, nariz=1.12, puente=.7, alas=1.0, labio=.72, parpado=.55, arco=.5, edad=.55, bolsa=.7, nuez=1, ropa='camisa', color='#33475a',
           piel='#c48f6d', pelo='corto', tinte=('#2c2624', '#a9a4a2', .5), barba=('corta', .32), ceja=1.05, iris='#4a3220', gafas='cuadro', giro=-26),
 # Dariel: 19. Hambre y hombros altos.
 'D': dict(ancho=.98, menton=.92, quijada=.94, cachete=.12, nariz=.98, alas=1.22, punta=1.08, labio=1.22, ojo=1.05, edad=0, nuez=1, hombro=.95, ropa='capucha', color='#8a4a22', piel='#8a5638', pelo='rizo', tinte=('#120c0b', '#120c0b', 0),
           barba=('sombra', .1), ceja=1.0, iris='#2b1a10', giro=24, ceja_corte=1),
 # Meca: 43. Mecánica; fuerza sin adorno.
 'M': dict(ancho=1.03, menton=.98, quijada=.98, pomulo=1.2, cachete=.35, nariz=.94, alas=1.14, punta=1.04, labio=1.3, ojo=1.02, edad=.3, bolsa=.2, cuello=.86, hombro=.93, busto=.75, ropa='overol', color='#2f3a48', piel='#6e4029', pelo='trasero',
           tinte=('#0f0b0b', '#0f0b0b', 0), ceja=.62, iris='#22140c', tocado='panuelo', tinta='#8f2c26', aretes=1, grasa=1, giro=-24),
 # Doña Luz: 71. Ha enterrado a los suyos y sigue de pie.
 'L': dict(ancho=1.0, menton=.85, quijada=.92, cachete=.35, papada=.45, nariz=1.02, alas=1.12, labio=.68, ojo=.92, parpado=.95, edad=1., bolsa=.75, cuello=.84, hombro=.86, busto=.7, ropa='flores', color='#6d3a4c', piel='#ad7d5e', pelo='mono',
           tinte=('#d9d4cf', '#8d8783', .25), ceja=.5, iris='#3a271a', gafas='redondo', aretes=1, giro=22),
 # Octavia: 50. Todo medido.
 'O': dict(ancho=.92, menton=.8, mentony=.1, quijada=.86, pomulo=1.35, hueco=.6, nariz=.92, narizl=1.04, puente=.25, alas=.84, punta=.86, labio=.95, ojoinc=1.0, parpado=.3, edad=.24, cuello=.8, hombro=.85, busto=.7, ropa='blazer', color='#17141c', piel='#d2a688',
           pelo='melena', tinte=('#0c0a0d', '#cfcad0', 0), mechon=1, ceja=.62, iris='#46584c', labial='#7c1f2a', aretes=1, maquilla=1, giro=-30),
 # Bruno: 56. Abogado; duerme mal.
 'B': dict(ancho=1.08, menton=1.18, quijada=1.12, cachete=.55, papada=.85, nariz=1.22, alas=1.25, punta=1.25, labio=.8, ojo=.92, parpado=.8, arco=.4, edad=.7, bolsa=1.05, cuello=1.12, hombro=1.08, ropa='camisa', color='#cfc8bc', piel='#c08a6a', pelo='calvo',
           tinte=('#2a2322', '#77706d', .35), barba=('bigote', .62), ceja=1.35, iris='#3b2a1c', corbata='#4e1f27', saco='#1f1d24', giro=26),
 # Vera: 27. Piloto; no pide permiso.
 'V': dict(ancho=.95, menton=.88, mentony=.12, quijada=.94, pomulo=1.2, hueco=.25, nariz=.92, narizl=.97, alas=.92, punta=.92, labio=.95, ojo=1.04, ojoinc=.4, edad=.05, cuello=.78, hombro=.86, busto=.6, ropa='piloto', color='#8e2620', piel='#d5a584',
           pelo='lado', tinte=('#c9ad7c', '#8a6a3f', .35), ceja=.65, iris='#5b7c8c', cicatriz=1, pecas=1, giro=-24),
 # Tomás: 47. Silla de ruedas, manos de dibujante.
 'T': dict(ancho=1.03, menton=1.1, quijada=1.04, hueco=.3, nariz=1.15, puente=1.0, alas=1.05, labio=.85, parpado=.35, arco=.7, edad=.62, bolsa=.4, cuello=1.05, hombro=1.1, ropa='camisa', color='#46523c', piel='#bb8361', pelo='coleta',
           tinte=('#3a2a20', '#8b827c', .3), barba=('larga', 1.7), ceja=1.25, iris='#556a3c', nuez=1, giro=24),
 # Don Rafa: 74. Firmó algo que no debía.
 'R': dict(ancho=.95, menton=1.0, quijada=.94, hueco=1.05, nariz=1.25, puente=.8, alas=1.12, punta=1.15, labio=.55, ojo=.9, parpado=1.0, edad=1.15, bolsa=1., cuello=.9, hombro=.92, ropa='camisa', color='#75684f', piel='#b88a6b', pelo='calvo',
           tinte=('#cfc9c4', '#8f8883', .3), barba=('bigote', .4), ceja=1.0, iris='#59656c', tocado='gorra', tinta='#4b4436', nuez=1, giro=-24),
 # Kiko: 33. Locutor.
 'K': dict(ancho=1.0, menton=1.0, quijada=1.0, cachete=.25, nariz=1.05, alas=1.08, labio=1.0, ojo=1.03, edad=.12, bolsa=.25, nuez=1, ropa='flores', color='#24565a', piel='#cd9674', pelo='copete', tinte=('#5a2a1a', '#8a4528', .4),
           barba=('corta', .28), ceja=1.1, iris='#4d3a1e', tocado='audifonos', tinta='#1b1b20', giro=26),
}
GESTOS = {
 'calma': {},
 'amable': dict(sonrisa=.42, cejas=.14, ojos=.9),   # la foto oficial: solo la usa el busto 3D
 'risa': dict(sonrisa=1.0, abre=.16, cejas=.3, ojos=.8),
 'rabia': dict(ceno=1.0, cejas=-.5, ojos=.86, tension=.7, sonrisa=-.35),
 'pena': dict(sonrisa=-.6, cejas=.35, ceno=.5, ojos=.68, miraz=-.35),
 'duda': dict(cejas=.35, ceno=.35, ojos=.86, asim=1.1, sonrisa=-.1, mirax=.45),
 'grito': dict(abre=1.0, cejas=.1, ceno=.9, ojos=1.1, sonrisa=.15),
}
