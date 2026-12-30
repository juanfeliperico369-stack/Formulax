"""Punto de Fuga · taller/pintar.py — del retrato a sus versiones: python pintar.py <carpeta de retratos> <salida.js>
1. ilustración: pincelada (Kuwahara) y filo de tinta · 2. vectorial: manchas de color trazadas en SVG · el píxel lo saca el juego de la ilustración."""
import sys, os, io, base64, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage import measure
def pincel(a, r=3):
    """cada punto toma el color de su vecindad más pareja: borra el grano y deja pinceladas"""
    rgb = a[..., :3]; al = a[..., 3:]; pre = rgb * al; mejor = None; vm = None; k = 2 * r + 1
    g = np.arange(-r * 2, r * 2 + 1); X, Y = np.meshgrid(g, g); an = np.arctan2(Y, X); d = np.hypot(X, Y)
    for s in range(8):
        df = np.abs((an - s * np.pi / 4 + np.pi) % (2 * np.pi) - np.pi); w = np.exp(-(d / (r * .95))**2) * np.clip(1.25 - df / .72, 0, 1); w[r * 2, r * 2] = .6; w /= w.sum()
        ms = nd.convolve(al[..., 0], w, mode='nearest')[..., None] + 1e-5; m = np.stack([nd.convolve(pre[..., c], w, mode='nearest') for c in range(3)], 2) / ms; q = np.stack([nd.convolve(pre[..., c] * rgb[..., c], w, mode='nearest') for c in range(3)], 2) / ms; v = 1 / (1e-5 + np.clip(q - m * m, 0, None).sum(2, keepdims=True))**3
        mejor = m * v if mejor is None else mejor + m * v; vm = v if vm is None else vm + v
    return mejor / vm
def ilustra(ruta, W):
    a = np.asarray(Image.open(ruta).convert('RGBA')).astype(float) / 255; p = pincel(a, 2); p = p * .78 + a[..., :3] * .22; p = np.clip(p * 1.12 + .012, 0, 1); lu = p @ [.3, .6, .1]
    s = np.hypot(nd.sobel(nd.gaussian_filter(lu, 1), 0), nd.sobel(nd.gaussian_filter(lu, 1), 1)); p = p * (1 - .42 * np.clip(s * 1.1 - .28, 0, 1))[..., None]; g = p.mean(2, keepdims=True); p = g + (p - g) * 1.1
    im = Image.fromarray((np.clip(np.dstack([p, a[..., 3]]), 0, 1) * 255).astype('uint8')); return im.crop((0, 0, im.width, im.height)).resize((W, W * 6 // 5), Image.LANCZOS)
def vector(im, tonos=9, W=120):
    """manchas planas apiladas de la más grande a la más chica, con el borde simplificado"""
    im = im.resize((W, W * 6 // 5), Image.LANCZOS); a = np.asarray(im).astype(float); al = a[..., 3] > 110; px = a[..., :3][al]; r = np.random.default_rng(4); C = px[r.choice(len(px), tonos)]
    for _ in range(14): d = ((px[:, None] - C[None])**2).sum(2).argmin(1); C = np.array([px[d == i].mean(0) if (d == i).any() else C[i] for i in range(tonos)])
    lab = np.full(al.shape, -1); lab[al] = d; o = np.argsort(C @ [.3, .6, .1])[::-1]; partes = []
    def traza(M, col):
        P = ''
        for c in measure.find_contours(np.pad(nd.gaussian_filter(M.astype(float), .55), 1), .5):
            if len(c) < 9: continue
            c = measure.approximate_polygon(c - 1, .42); P += 'M' + 'L'.join(f'{x:.1f} {y:.1f}'.replace('.0', '') for y, x in c[:-1]) + 'Z'
        if P: partes.append(f'<path fill="#{"".join("%02x" % int(v) for v in col)}" d="{P}"/>')
    traza(al, C[o[0]])
    for k, i in enumerate(o[1:], 1): traza(np.isin(lab, o[k:]), C[i])
    return ''.join(partes)
if __name__ == '__main__':
    car, sal = sys.argv[1:3]; R = {}; V = {}
    for f in sorted(os.listdir(car)):
        if not f.endswith('.png'): continue
        k = f[:-4].replace('-', '.'); im = ilustra(f'{car}/{f}', 300); b = io.BytesIO(); im.save(b, 'WEBP', quality=62, method=6, alpha_quality=60); R[k] = base64.b64encode(b.getvalue()).decode()
        if f.endswith('-calma.png'): V[f[0]] = vector(im)
        if len(sys.argv) > 3: im.save(f'{sys.argv[3]}/{f}')
    open(sal, 'w').write('/* Punto de Fuga · hecho por taller/pintar.py: no se edita a mano. Retratos propios, esculpidos y pintados en este repositorio. */\nexport const CARAS = ' + json.dumps(R).replace('"', "'") + ';\nexport const TRAZOS = ' + json.dumps(V, ensure_ascii=False).replace("'", '’') + ';\n')
    print(len(R), 'retratos', sum(map(len, R.values())) // 1024, 'KB ·', len(V), 'vectores', sum(map(len, V.values())) // 1024, 'KB')
