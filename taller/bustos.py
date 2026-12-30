"""Punto de Fuga · taller/bustos.py <salida.js> [ids] — del mismo busto del retrato saca la versión 3D liviana que va en el juego.
El pelo se vuelve volumen a partir de sus hebras; todo queda en una malla con color por punto: Int16 × 1/1000 + RGB, en base64."""
import sys, os, json, base64, bpy, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import retratar as R; from elenco import ELENCO; from scipy import ndimage as nd; from scipy.spatial import cKDTree; from skimage import measure
def srgb(c): c = np.clip(c, 0, 1); return np.where(c < .0031, c * 12.92, 1.055 * c**(1 / 2.4) - .055)
def base(o):
    for m in o.data.materials:
        for n in m.node_tree.nodes:
            if n.type == 'BSDF_PRINCIPLED': return np.array(n.inputs['Base Color'].default_value[:3])
    return np.array([.1, .1, .1])
def tri(o, dg):
    e = o.evaluated_get(dg); m = e.to_mesh(); m.calc_loop_triangles(); v = np.array([o.matrix_world @ x.co for x in m.vertices]); t = np.array([x.vertices[:] for x in m.loop_triangles]); return v, t
def poda(v, t, K, n):
    """deja cerca de n triángulos y le devuelve a cada punto el color del más cercano"""
    M = bpy.data.meshes.new('p'); M.from_pydata(v.tolist(), [], t.tolist()); o = bpy.data.objects.new('p', M); bpy.context.scene.collection.objects.link(o)
    if len(t) > n: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = n / len(t)
    v2, t2 = tri(o, bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o); return v2, t2, K[cKDTree(v).query(v2, k=min(4, len(v)))[1]].mean(1) if len(v) > 4 else K[:len(v2)]
def ojo(c, mira, iris):
    """solo la parte de adelante: pupila, iris y blanco"""
    z = np.array(mira, float); z /= np.linalg.norm(z); x = np.cross([0, 0, 1.], z); x /= np.linalg.norm(x); y = np.cross(z, x); V, K, T = [], [], []; W = 12
    for a, b, k in ((0, .2, (.004,) * 3), (.2, .46, iris), (.46, 1.45, (.3, .265, .245))):
        i0 = len(V)
        for h in (a, b):
            for j in range(W): w = j / W * 6.2832; V.append(c + 1.235 * (z * np.cos(h) + (x * np.cos(w) + y * np.sin(w)) * np.sin(h))); K.append(k)
        for j in range(W): p, q = i0 + j, i0 + (j + 1) % W; T += [[p, p + W, q + W], [p, q + W, q]]
    return np.array(V), np.array(T), np.array(K)
def busto(id):
    bpy.ops.wm.read_factory_settings(use_empty=True); R.ancho_ = 200; R.persona(id, 'calma', .24); s = bpy.context.scene; dg = bpy.context.evaluated_depsgraph_get(); P = []; pts, col = [], []; q = {**R.E.BASE, **ELENCO[id]}; rastro = []; tela = []
    for o in list(s.collection.all_objects):
        if o.type == 'CURVES':
            if 'pestanas' in o.name: continue
            a = np.zeros(len(o.data.attributes['position'].data) * 3, 'f'); o.data.attributes['position'].data.foreach_get('vector', a); a = a.reshape(-1, 3); c = (R.lin(q['tinte'][0]) * (1 - q['tinte'][2]) + R.lin(q['tinte'][1]) * q['tinte'][2]) * 1.05
            if 'mechon' in o.name: c = R.lin('#c9c4c8')
            if 'barba' in o.name and q.get('barba', ('',))[0] in ('corta', 'sombra'): rastro.append((a, c)); continue
            if 'cejas' in o.name: pts.append(a[::3]); col.append(np.tile(c * .7, (len(a[::3]), 1))); continue
            pts.append(a); col.append(np.tile(c, (len(a), 1))); continue
        if o.type != 'MESH' and o.type != 'CURVE': continue
        if len(o.data.materials) and o.data.materials[0].name.startswith('ojo'):
            c = np.array(o.location); d = o.matrix_world.to_3x3() @ __import__('mathutils').Vector((0, 0, 1)); P.append([0, *ojo(c, d, np.clip(R.lin(q['iris']) * 1.2, 0, 1)), 'ojo']); continue
        v, t = tri(o, dg)
        if not len(t): continue
        if o.type == 'MESH' and 'col' in o.data.color_attributes: K = np.zeros(len(o.data.vertices) * 4, 'f'); o.data.color_attributes['col'].data.foreach_get('color', K); K = K.reshape(-1, 4)[:, :3]
        else: K = np.tile(base(o), (len(v), 1))
        n = o.name; ro = n.startswith(('ropa', 'blusa')); tela += [v] if ro else []; P.append([int(ro), *poda(v, t, K, 1300 if n.startswith('cabeza') else 620 if ro else 260 if n.startswith('tocado') else 130), n])
    pelo = np.concatenate(pts); tin = np.concatenate(col); lo = pelo.min(0) - 1.5; h = .36; N = np.ceil((pelo.max(0) + 1.5 - lo) / h).astype(int); D = np.histogramdd(pelo, N, [(lo[i], lo[i] + N[i] * h) for i in range(3)])[0]; D = nd.gaussian_filter(np.minimum(D, 6), .85); vh, th, _, _ = measure.marching_cubes(D, .55); vh = lo + (vh + .5) * h; k = cKDTree(pelo[::3]).query(vh)[1]; K = tin[::3][k]; r = np.random.default_rng(1); K = K * (.8 + .5 * nd.gaussian_filter1d(r.random(len(K)), 3)[:, None]); v2, t2, K2 = poda(vh, th[:, ::-1], K, 700); P.append([0, v2, t2, K2, 'pelo'])
    for p in P:
        if not p[4].startswith('cabeza'): continue
        for a, c in rastro: d = cKDTree(a[::2]).query(p[1])[0]; w = (np.clip(1.25 - d, 0, 1) * (.62 if q['barba'][0] == 'corta' else .4))[:, None]; p[3] = p[3] * (1 - w) + c * w
        if tela: # la piel que va debajo de la ropa se hunde para que no asome
            f = np.cross(p[1][p[2][:, 1]] - p[1][p[2][:, 0]], p[1][p[2][:, 2]] - p[1][p[2][:, 0]]); N = np.zeros_like(p[1]); [np.add.at(N, p[2][:, j], f) for j in range(3)]; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; N *= np.sign((N * (p[1] - p[1].mean(0))).sum()) or 1; d = cKDTree(np.concatenate(tela)).query(p[1])[0]; p[1] = p[1] - N * (np.clip(1.6 - d, 0, 1.2) * (p[1][:, 2] < -14))[:, None]
            m = p[1][p[2]].mean(1); r_ = np.hypot(m[:, 0], m[:, 1] - 1); p[2] = p[2][~((m[:, 2] < -14.5) & (r_ > 7.6))] # y los hombros los pone la ropa
    V, T, C, ini = [], [], [], 0; P.sort(key=lambda p: p[0]); cab = 0
    for ro, v, t, k, _ in P:
        f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); m = v[t].mean(1) - v.mean(0)
        if (f * m).sum() < 0: t = t[:, ::-1]
        V.append(v); C.append(k); T.append(t + ini); ini += len(v)
        if not ro: cab += len(t)
    V = np.concatenate(V); C = np.concatenate(C); T = np.concatenate(T); b = (V * 1000).clip(-32767, 32767).astype('<i2').tobytes() + (srgb(C) * 255).astype('u1').tobytes(); b += b'\0' * (len(b) % 2) + T.astype('<u2').tobytes(); return [len(V), len(T), cab, base64.b64encode(b).decode()]
if __name__ == '__main__':
    O = {i: busto(i) for i in (sys.argv[2] if len(sys.argv) > 2 else 'EDMLOBVTRK')}; open(sys.argv[1], 'w').write('/* Punto de Fuga · hecho por taller/bustos.py: [puntos, triángulos, triángulos sin la ropa, datos] */\nexport const BUSTOS = ' + json.dumps(O).replace('"', "'") + ';\n'); print({k: (v[0], v[1], v[2], len(v[3]) // 1024) for k, v in O.items()})
