"""Punto de Fuga · taller/lugares.py <carpeta> <salida.js> — las escenas ya pintadas, listas para el juego"""
import sys, os, io, json, base64; from PIL import Image
O = {}
for f in sorted(os.listdir(sys.argv[1])):
    b = io.BytesIO(); Image.open(f'{sys.argv[1]}/{f}').convert('RGB').resize((480, 360), Image.LANCZOS).save(b, 'WEBP', quality=66, method=6); O[f[:-4]] = base64.b64encode(b.getvalue()).decode()
open(sys.argv[2], 'w').write('/* Punto de Fuga · hecho por taller/lugares.py: los lugares de la novela, armados y pintados en este repositorio. */\nexport const LUGARES = ' + json.dumps(O).replace('"', "'") + ';\n'); print(len(O), sum(map(len, O.values())) // 1024, 'KB')
