"""Punto de Fuga · taller/esculturas.py <carpeta> [ids] — la versión 3D de cerca: la misma escultura del retrato con el detalle horneado.
Sale por persona: malla liviana con UV, una hoja de color (con la sombra de los rincones), una de relieve y las guías del pelo.
Para juntarlas en src/mundo/esculturas.js: python esculturas.py --une <carpeta> <salida.js>"""
import sys, os, json, base64, io, zlib, glob, numpy as np
COLOR, RELIEVE = (1024, 1024), (640, 640)
def une(car, sal):
    from PIL import Image; O = {}
    for f in sorted(glob.glob(car + '/*.json'), key=lambda f: 'EDMLOBVTRK'.index(os.path.basename(f)[0])):
        q = json.load(open(f)); i = q.pop('id'); b = f[:-5]
        for k, t, c in (('col', (768, 768), 72), ('rel', RELIEVE, 70)): im = Image.open(f'{b}-{k}.png').convert('RGB').resize(t, Image.LANCZOS); m = io.BytesIO(); im.save(m, 'WEBP', quality=c, method=6); q[k] = base64.b64encode(m.getvalue()).decode()
        O[i] = q
    open(sal, 'w').write('/* Punto de Fuga · hecho por taller/esculturas.py: no se edita a mano. Malla, color, relieve y pelo de cada persona del elenco. */\nexport const ESCULTURAS = ' + json.dumps(O, separators=(',', ':')) + ';\n'); print({k: {a: len(v) // 1024 for a, v in q.items() if isinstance(v, str)} for k, q in O.items()}, os.path.getsize(sal) // 1024, 'KB')
if len(sys.argv) > 1 and sys.argv[1] == '--une': une(*sys.argv[2:4]); sys.exit()
import bpy, bmesh; from mathutils import Vector; from mathutils.bvhtree import BVHTree; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import retratar as R; from elenco import ELENCO; from scipy.spatial import cKDTree; from scipy.ndimage import distance_transform_edt; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components; from fast_simplification import simplify
def activa(o, *mas):
    bpy.ops.object.select_all(action='DESELECT'); [x.select_set(True) for x in mas]; o.select_set(True); bpy.context.view_layer.objects.active = o
def volumen(v, t): v = v - v.mean(0); return float((v[t[:, 0]] * np.cross(v[t[:, 1]], v[t[:, 2]])).sum())
def liviana(o, n, corta=None, cara=False):
    """copia con pocos triángulos: se suelda, se quitan migas y se simplifica; la cara se infla antes para que allí queden más"""
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = e.to_mesh(); m.calc_loop_triangles(); mw = np.array(o.matrix_world); v = np.zeros(len(m.vertices) * 3, 'f'); m.vertices.foreach_get('co', v); v = v.reshape(-1, 3) @ mw[:3, :3].T + mw[:3, 3]; t = np.zeros(len(m.loop_triangles) * 3, 'i'); m.loop_triangles.foreach_get('vertices', t); t = t.reshape(-1, 3)
    _, i, j = np.unique(np.round(v * 400).astype(int), axis=0, return_index=True, return_inverse=True); v = v[i]; t = j.ravel()[t]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
    if corta is not None: s = corta(v); t = t[~s[t].any(1)]
    c = connected_components(coo_matrix((np.ones(len(t) * 2), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), (len(v),) * 2), False)[1]; k = np.bincount(c[t[:, 0]]); t = t[k[c[t[:, 0]]] > k.max() * .06]; w = np.zeros(len(v))
    if cara: w = np.clip((v[:, 1] - 2) / 4, 0, 1) * np.clip((v[:, 2] + 11) / 3, 0, 1) * np.clip((6.5 - v[:, 2]) / 3, 0, 1)
    f = v * (1 + .9 * w)[:, None]
    if len(t) > n: v2, t = simplify(f.astype('f'), t.astype('i'), target_count=n, agg=6); d, q = cKDTree(f).query(v2, k=3); d = 1 / (d + 1e-5); v = v2 + ((v - f)[q] * (d / d.sum(1, keepdims=True))[..., None]).sum(1)
    if volumen(v, t) < 0: t = t[:, ::-1]
    u, t = np.unique(t, return_inverse=True); b = R.pone(v[u], t.reshape(-1, 3), o.data.materials[0], None, 'liviana'); return b
def visible(bs, ojos, boca):
    """quita las caras que nunca se ven: el fondo de la cuenca, la boca por dentro, la nariz por dentro"""
    V, F, d = [], [], 0
    for b in bs: v = np.array([x.co for x in b.data.vertices]); V.append(v); F += [tuple(i + d for i in p.vertices) for p in b.data.polygons]; d += len(v)
    A = BVHTree.FromPolygons(np.concatenate(V).tolist(), F); r = np.random.default_rng(3); D = r.normal(size=(56, 3)); D /= np.linalg.norm(D, axis=1, keepdims=True); D[:, 2] = np.maximum(D[:, 2], -.75); q = []
    def globo(o, d):
        for c in ojos:
            m = c - o; s = m @ d
            if s > 0 and m @ m - s * s < 1.44: return True
    for b in bs:   # solo la cabeza contra sí misma: la ropa no cuenta, para que el cuello no quede mordido
        m = bmesh.new(); m.from_mesh(b.data); mal = []
        for f in m.faces:
            c = np.array(f.calc_center_median())
            n = np.array(f.normal); o = c + n * .03
            if not any(x @ n > .08 and not globo(o, x) and A.ray_cast(Vector(o), Vector(x))[0] is None for x in D): mal.append(f)
        s = set(mal); mal = [f for f in mal if sum(any(g is not f and g not in s for g in e.link_faces) for e in f.edges) < 2]
        dentro = [f for f in m.faces if abs(f.calc_center_median().x) < 3.6 and abs(f.calc_center_median().z - boca) < 4.2 and f.calc_center_median().y > (0 if abs(f.calc_center_median().z - boca) < 2.6 else 2.5) and any((h := A.ray_cast(f.calc_center_median() + Vector((0, .02, 0)), Vector(x).normalized()))[0] is not None and h[3] > .12 for x in ((0, 1, 0), (0, 1, .35)))]   # la boca por dentro: si algo la tapa por delante, sobra
        bmesh.ops.delete(m, geom=list(set(mal + dentro)), context='FACES'); m.to_mesh(b.data); m.free()
def despliega(b, x0, y0, x1, y1, cab=False):
    """hoja enrollada alrededor de la cabeza: el frente recibe más papel que la nuca y la costura queda atrás"""
    M = b.data; v = np.array([p.co for p in M.vertices]); l = np.array([p.vertex_index for p in M.loops]); r = np.hypot(v[:, 0], v[:, 1]); a = np.arctan2(v[:, 0], v[:, 1] + (1 if cab else 3)) / np.pi; k = np.interp(v[:, 2], [-1, 6], [.5, -.7]) if cab else np.full(len(v), -.45); h = v[:, 2] + k * (r - 7); h = (h - h.min()) / (np.ptp(h) + 1e-6)
    dentro = np.zeros(len(l), bool)
    if not cab: B = BVHTree.FromPolygons([p.co for p in M.vertices], [tuple(p.vertices) for p in M.polygons]); L = [Vector(x).normalized() for x in ((0, 1, .25), (1, .6, .3), (-1, .6, .3), (1, -.5, .4), (-1, -.5, .4), (0, -1, .4), (0, .5, 1), (0, 1, -.3))]; dentro = np.repeat([not any(p.normal.dot(x) > .05 and B.ray_cast(p.center + p.normal * .04, x)[0] is None for x in L) for p in M.polygons], 3)
    t = a[l].reshape(-1, 3); m = np.ptp(t, axis=1) > 1; t[m] = np.where(t[m] < 0, t[m] + 2, t[m]); lej = m & (t.mean(1) > 1); t[lej] -= 2; f = lambda x: np.where(np.abs(x) <= 1, x * (1.45 - .45 * np.abs(x)), np.sign(x) * (1 + (np.abs(x) - 1) * .55)); u = .5 + f(t).ravel() * .47; u = np.clip(u, 0, 1); M.uv_layers.new(name='uv'); M.uv_layers.active.data.foreach_set('uv', np.c_[x0 + u * (x1 - x0), y0 + (h[l] if cab else np.where(dentro, h[l] * .2, .21 + h[l] * .79)) * (y1 - y0)].astype('f').ravel())
def suelto(b, x0, y0, x1, y1):
    activa(b); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(island_margin=.02); bpy.ops.object.mode_set(mode='OBJECT'); L = b.data.uv_layers.active.data; u = np.zeros(len(L) * 2, 'f'); L.foreach_get('uv', u); L.foreach_set('uv', (u.reshape(-1, 2) * [x1 - x0, y1 - y0] + [x0, y0]).astype('f').ravel())
def guias(o, n, k, r):
    a = np.zeros(len(o.data.attributes['position'].data) * 3, 'f'); o.data.attributes['position'].data.foreach_get('vector', a); m = len(o.data.curves); a = a.reshape(m, -1, 3); n = min(n, m); a = a[r.choice(m, n, replace=False)]; t = np.linspace(0, a.shape[1] - 1, k); i = np.minimum(t.astype(int), a.shape[1] - 2); f = (t - i)[None, :, None]; return a[:, i] * (1 - f) + a[:, i + 1] * f
def b64(b): return base64.b64encode(zlib.compress(b, 9, -15)).decode()
def planos(a): a = np.ascontiguousarray(a); return a.view('u1').reshape(len(a), -1).T.tobytes()   # bytes parecidos juntos: comprime mejor
def escultura(id, car):
    bpy.ops.wm.read_factory_settings(use_empty=True); R.ancho_ = 500; R.persona(id, 'amable', .115); s = bpy.context.scene; q = {**R.E.BASE, **ELENCO[id]}; r = np.random.default_rng(ord(id)); obs = list(s.collection.all_objects); pelo = {}; pares = []
    ropa = [o for o in obs if o.name.startswith(('ropa', 'blusa'))]; pv = np.concatenate([np.array([v.co for v in o.data.vertices])[::3] for o in ropa]); kd = cKDTree(pv)
    def tapa(v): z = v[:, 2]; return (z < -13.5) & ((np.hypot(v[:, 0], v[:, 1] - 1) > 8.6) | (z < -31))
    for o in obs:
        n = o.name.split('.')[0]
        if o.type == 'CURVES':
            if n == 'pestanas': g = guias(o, 999, 4, r)
            elif n == 'cejas': g = guias(o, 460, 3, r)
            elif n == 'barba': g = guias(o, 1500 if q['barba'][0] != 'larga' else 1100, 3 if q['barba'][0] != 'larga' else 5, r)
            elif n == 'mechon': g = guias(o, 90, 9, r)
            else: g = guias(o, 1300, 8 if q['pelo'] in ('corto', 'calvo') else 10, r)
            pelo[n] = g; continue
        if o.type not in ('MESH', 'CURVE') or (len(o.data.materials) and o.data.materials[0].name.startswith('ojo')): o.hide_render = o.type not in ('MESH', 'CURVE') or False; continue
        if o.type == 'MESH' and n in ('cabeza', 'ropa', 'blusa', 'tocado'):
            v = np.array([x.co for x in o.data.vertices]); f = np.array([x.vertices[:] for x in o.data.polygons])
            if volumen(v, f) < 0: o.data.flip_normals()
        cab = n == 'cabeza'; b = liviana(o, dict(cabeza=4200, ropa=2600, blusa=600, tocado=800).get(n, 220), tapa if cab else None, cab); b.name = 'liviana'; b.hide_render = True; pares.append((n, o, b))
    c0 = R.E.ojo_c(q); visible([p[2] for p in pares if p[0] == 'cabeza'], [np.array([k * c0[0], c0[1], c0[2]]) for k in (-1, 1)], -7.15 * q['largo'])
    # hoja: la cabeza arriba, a lo ancho; abajo la ropa y a su derecha lo que lleva puesto
    chicos = [p for p in pares if p[0] not in ('cabeza', 'ropa', 'tocado', 'blusa')]
    for n, o, b in pares:
        if n in ('cabeza', 'ropa', 'tocado', 'blusa'): despliega(b, *dict(cabeza=(.003, .3, .997, .997), ropa=(.003, .003, .6, .292), tocado=(.61, .1, .997, .292), blusa=(.61, .1, .997, .292))[n], n == 'cabeza')
    for i, (n, o, b) in enumerate(chicos): w = .387 / len(chicos); suelto(b, .61 + i * w, .003, .61 + (i + 1) * w - .004, .092)
    im = {k: bpy.data.images.new(k, *COLOR, float_buffer=False, is_data=k != 'emi') for k in ('emi', 'nor', 'ao')}; s.render.engine = 'CYCLES'; s.cycles.samples = 16; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('HILOS', '2')); w = bpy.data.worlds.new('w'); s.world = w; w.light_settings.distance = 7
    mb = bpy.data.materials.new('horno'); mb.use_nodes = True; ni = mb.node_tree.nodes.new('ShaderNodeTexImage')
    for n, o, b in pares: b.data.materials.clear(); b.data.materials.append(mb)
    def hornea(tipo, k, **a):
        ni.image = im[k]; mb.node_tree.nodes.active = ni
        for j, (n, o, b) in enumerate(pares): b.hide_render = False; activa(b, o); bpy.ops.object.bake(type=tipo, use_selected_to_active=True, cage_extrusion=.35 if n == 'cabeza' else .7, max_ray_distance=.9 if n == 'cabeza' else 1.7, margin=6, use_clear=j == 0, **a); b.hide_render = True
    hornea('NORMAL', 'nor', normal_space='OBJECT', normal_r='POS_X', normal_g='POS_Y', normal_b='POS_Z'); hornea('AO', 'ao'); vistos = set()
    for n, o, b in pares:
        for m in o.data.materials:
            if m.name in vistos: continue
            vistos.add(m.name); T = m.node_tree; p = T.nodes['Principled BSDF']; e = T.nodes.new('ShaderNodeEmission'); c = p.inputs['Base Color']; sal = next(x for x in T.nodes if x.type == 'OUTPUT_MATERIAL')
            if c.is_linked: T.links.new(c.links[0].from_socket, e.inputs[0])
            else: e.inputs[0].default_value = c.default_value
            T.links.new(e.outputs[0], sal.inputs[0])
    hornea('EMIT', 'emi')
    def pix(k): a = np.zeros(COLOR[0] * COLOR[1] * 4, 'f'); im[k].pixels.foreach_get(a); return a.reshape(COLOR[1], COLOR[0], 4)[::-1, :, :3]
    from PIL import Image; e, a, nr = pix('emi'), pix('ao'), pix('nor'); fa = nr.max(2) < .02; fa[int(COLOR[1] * .7):] |= a[int(COLOR[1] * .7):].max(2) < .1; from scipy.ndimage import label, binary_dilation as gordo; m_ = (a.max(2) < .2) & (np.arange(COLOR[1])[:, None] < COLOR[1] * .7) & (np.arange(COLOR[1])[:, None] > COLOR[1] * .28); m_[:, :380] = m_[:, 650:] = False; g_, k_ = label(m_); m_ &= np.bincount(g_.ravel(), minlength=k_ + 1)[g_] < 900; fa |= gordo(m_, iterations=2); i = distance_transform_edt(fa, return_distances=False, return_indices=True); e, a, nr = e[i[0], i[1]], a[i[0], i[1]], nr[i[0], i[1]]   # lo que no recibió color toma el de al lado
    e = np.where(e < .0031, e * 12.92, 1.055 * np.clip(e, 0, 1)**(1 / 2.4) - .055) if e.max() <= 1 and im['emi'].is_float else e; Image.fromarray((np.clip(e * np.maximum(np.clip(a, .3, 1)**.5, np.where(np.arange(COLOR[1])[:, None, None] > COLOR[1] * .7, .82, 0)), 0, 1) * 255).astype('u1')).save(f'{car}/{id}-col.png'); Image.fromarray((np.clip(nr, 0, 1) * 255).astype('u1')).save(f'{car}/{id}-rel.png')
    # malla: un punto por cada par posición + UV
    P, U, N, K, I, ini = [], [], [], [], [], 0; clase = dict(cabeza=0, ropa=1, blusa=1, tocado=1 if q.get('tocado') != 'audifonos' else 3)
    for n, o, b in pares:
        M = b.data; v = np.array([x.co for x in M.vertices]); l = np.array([x.vertex_index for x in M.loops]); u = np.zeros(len(l) * 2, 'f'); M.uv_layers.active.data.foreach_get('uv', u); u = u.reshape(-1, 2); f = np.c_[l, np.round(u * 4095)].astype(int); un, inv = np.unique(f, axis=0, return_inverse=True); 
        if n == 'cabeza': s = np.clip((.95 - kd.query(v)[0]) / .6, 0, 1) * np.clip((-10.5 - v[:, 2]) / 1.5, 0, 1); v[:, :2] -= (v[:, :2] - [0, -1]) / (np.linalg.norm(v[:, :2] - [0, -1], axis=1, keepdims=True) + 1e-6) * (s * .6)[:, None]; v[:, 2] -= s * .35   # la piel se hunde bajo la tela
        P.append(v[un[:, 0]]); U.append(un[:, 1:] / 4095); K.append(np.full(len(un), clase.get(n, 2 if n.startswith(('Torus', 'Sphere')) else 3 if q.get('gafas') == 'cuadro' else 2))); I.append(inv.reshape(-1, 3) + ini); ini += len(un)
    P, U, K, I = map(np.concatenate, (P, U, K, I)); orden = {}; [orden.setdefault(i, len(orden)) for i in I.ravel().tolist()]; o_ = np.array(list(orden)); inv = np.zeros(len(P), int); inv[o_] = np.arange(len(o_)); P, U, K, I = P[o_], U[o_], K[o_], inv[I]
    d = lambda a: np.diff(a, axis=0, prepend=a[:1] * 0); malla = planos(d(np.round(P * 800).astype('<i2'))) + planos(d(np.round(U * 4095).astype('<i2'))) + K.astype('u1').tobytes() + planos(np.diff(I.ravel(), prepend=0).astype('<i2').reshape(-1, 1)); H, datos = [], b''
    for n, g in pelo.items():
        g = g[np.lexsort((np.round(g[:, 0, 1]), np.round(g[:, 0, 2])))]; dl = np.diff(g, axis=1); e = float(np.abs(dl).max() / 127); datos += planos(d(np.round(g[:, 0] * 800).astype('<i2'))) + planos(np.round(dl / e).astype('i1').reshape(len(g), -1)); H.append([n, len(g), g.shape[1], round(e, 6)])
    json.dump(dict(id=id, n=[len(P), len(I)], malla=b64(malla), pelo=H, hebras=b64(datos), tinte=q['tinte'], iris=q['iris'], piel=q['piel'], ojo=[round(float(x), 3) for x in c0]), open(f'{car}/{id}.json', 'w')); [print(n, len(b.data.polygons)) for n, o, b in pares]; print('LISTO', id, len(P), len(I), len(malla), len(datos), H, flush=True)
if __name__ == '__main__':
    for i in (sys.argv[2] if len(sys.argv) > 2 else 'EDMLOBVTRK'): escultura(i, sys.argv[1])
