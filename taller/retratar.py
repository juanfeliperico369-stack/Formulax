"""Punto de Fuga · taller/retratar.py — pinta los retratos: python retratar.py <salida> <ancho> <muestras> E:calma D:rabia …
Blender (bpy) solo pone la luz y la cámara; la forma, el pelo y la ropa salen de este taller."""
import sys, os, bpy, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import esculpir as E; from elenco import ELENCO, GESTOS; from mathutils import Vector, Matrix
def lin(h): c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return np.where(c < .04, c / 12.92, ((c + .055) / 1.055)**2.4)
def ruido(P, k, s=0):   # ruido suave barato
    r = np.random.default_rng(s); o = 0
    for i in range(6): d = r.normal(size=3); d /= np.linalg.norm(d); o = o + np.sin(P @ d * k * r.uniform(.7, 1.5) + r.uniform(0, 6.3))
    return o / 6
def nodo(m, tipo, **k):
    n = m.node_tree.nodes.new(tipo)
    for a, b in k.items(): setattr(n, a, b)
    return n
def mat(nombre, col=None, rug=.5, **k):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rug
    if col is not None: b.inputs['Base Color'].default_value = (*col, 1)
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    return m, b
def pone(v, c, m, colores=None, nombre='o'):
    M = bpy.data.meshes.new(nombre); M.vertices.add(len(v)); M.vertices.foreach_set('co', v.astype('f').ravel()); M.loops.add(c.size); M.loops.foreach_set('vertex_index', c.astype('i').ravel()); M.polygons.add(len(c)); M.polygons.foreach_set('loop_start', np.arange(0, c.size, 3, dtype='i')); M.polygons.foreach_set('use_smooth', np.ones(len(c), bool)); M.update(calc_edges=True)
    if colores is not None: a = M.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[colores, np.ones(len(v))].astype('f').ravel())
    M.materials.append(m); o = bpy.data.objects.new(nombre, M); bpy.context.scene.collection.objects.link(o); return o
def normales(v, c):
    n = np.zeros_like(v); f = np.cross(v[c[:, 1]] - v[c[:, 0]], v[c[:, 2]] - v[c[:, 0]]); [np.add.at(n, c[:, i], f) for i in range(3)]; return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)
def siembra(v, c, n, peso, cuantos, r):
    t = v[c]; ar = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1) * peso[c].mean(1); s = ar.sum()
    if s < 1e-6: return np.zeros((0, 3)), np.zeros((0, 3))
    k = r.choice(len(c), cuantos, p=ar / s); a, b = r.random(cuantos), r.random(cuantos); f = a + b > 1; a[f], b[f] = 1 - a[f], 1 - b[f]
    w = np.stack([1 - a - b, a, b], 1)[..., None]; return (v[c[k]] * w).sum(1), (n[c[k]] * w).sum(1)
def hebras(L, m, radio, punta=.25, nombre='pelo'):
    """L: (n, pasos, 3)"""
    n, k, _ = L.shape
    if not n: return
    h = bpy.data.hair_curves.new(nombre); h.add_curves([k] * n); h.attributes['position'].data.foreach_set('vector', L.astype('f').ravel())
    a = h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.tile(radio * np.linspace(1, punta, k), n).astype('f')); h.materials.append(m)
    o = bpy.data.objects.new(nombre, h); bpy.context.scene.collection.objects.link(o)
def m_pelo(a, b, mezcla, rug=.38):
    m, p = mat('pelo', rug=rug); p.inputs['Specular IOR Level'].default_value = .55; i = nodo(m, 'ShaderNodeHairInfo') if hasattr(bpy.types, 'ShaderNodeHairInfo') else nodo(m, 'ShaderNodeObjectInfo'); r = nodo(m, 'ShaderNodeValToRGB'); e = r.color_ramp.elements
    a, b = lin(a), lin(b); e[0].color = (*(a * .75), 1); e[1].color = (*(a * 1.35), 1)
    if mezcla: x = r.color_ramp.elements.new(1 - mezcla); x.color = (*(a * 1.2), 1); x = r.color_ramp.elements.new(min(.999, 1 - mezcla + .04)); x.color = (*b, 1); e[-1].color = (*(b * 1.15), 1)
    m.node_tree.links.new(i.outputs['Random'], r.inputs[0]); m.node_tree.links.new(r.outputs[0], p.inputs['Base Color']); return m
def sdf(p, q, e): return E.cabeza((p[..., 0].astype('f'), p[..., 1].astype('f'), p[..., 2].astype('f')), q, e, True)
def empuja(p, q, e, piso):
    d = sdf(p, q, e); f = d < piso; n = p - np.array([0, -1.2, 1.0]); n /= np.linalg.norm(n, axis=-1, keepdims=True); return p + n * ((piso - d) * f)[..., None]
def peina(R, N, q, e, r, largo, rumbo, pasos=10, alza=.35, cae=.0, onda=0, radio=.0, mech=0, piso=.12, sep=.35):
    """crece cada hebra: sale con la normal y se va acostando hacia rumbo(p, t)"""
    n = len(R); L = np.zeros((n, pasos, 3)); L[:, 0] = R - N * .1; p = R.copy(); la = largo * r.uniform(.75, 1.1, n) if np.isscalar(largo) else largo * r.uniform(.8, 1.1, n); ru = r.normal(0, .16, (n, 3))
    for i in range(1, pasos):
        t = i / (pasos - 1); d = N * alza * (1 - t)**1.5 + rumbo(p, t) + ru + np.array([0, 0, -cae * t]); d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9; p = p + d * (la / (pasos - 1))[:, None]; p = empuja(p, q, e, piso + sep * (1 - abs(2 * t - 1)) * r.random(n)); L[:, i] = p
    if mech:   # mechones: las puntas se juntan
        g = r.choice(n, mech); from scipy.spatial import cKDTree; j = g[cKDTree(R[g]).query(R)[1]]; t = np.linspace(0, 1, pasos)[None, :, None]; L = L + (L[j] - L) * (.72 * t**.9)
        if onda: f = r.uniform(0, 6.3, n)[j][:, None]; s = np.linspace(0, 1, pasos)[None] * onda * 6.283; a = radio * np.minimum(1, np.linspace(0, 1, pasos) * 2.5)[None]; L += np.stack([np.cos(s + f) * a, np.sin(s + f) * a, np.sin(s * 1.0 + f + 1) * a * .7], 2)
    return L
def cuero(v, q, atras=0., pico=0.):
    """dónde nace el pelo"""
    a = np.arctan2(np.abs(v[:, 0]), v[:, 1] + .5); z = np.interp(a, [0, .3, .62, .85, 1.02, 1.22, 1.45, 1.75, 2.1, 3.15], [6.9 + atras, 7.25 + atras * 1.5, 6.6 + atras * 1.9, 4.6 + atras, 1.6, -1.2, 1.9, 1.7, -3.2, -6.6]); z = z - pico * E.g(a, .2) + .25 * ruido(v, 2.2, 3)
    return E.paso(-.15, .7, v[:, 2] - z) * (np.abs(v[:, 0]) < 7.75 * q['ancho'])
def persona(id, gesto, res):
    q = {**E.BASE, **ELENCO[id]}; e = {**E.GESTO, **GESTOS[gesto]}; r = np.random.default_rng(ord(id)); x0 = 22 if res < .11 else 20
    v, c = E.malla(q, e, res, ((-10.2, 10.2), (-11.8, 12.6), (-34.0 if q.get('ropa') in ('blazer', 'escote', 'camiseta') else -24.0, 12.6))); v = v.astype(float); n = normales(v, c); n *= np.sign((n * (v - [0, -1, 1])).sum(1).mean()); X, Y, Z = v.T; A = np.abs(X); w = q['ancho']
    # ---- piel pintada
    piel = lin(q['piel']); K = np.tile(piel, (len(v), 1)); L = q['largo']; mz = -7.15 * L; roj = np.clip(.5 * E.g(A - 4.4, 1.9) * E.g(Z + 3.3, 1.9) * (Y > 3) + .75 * E.g(A, 1.4) * E.g(Z + 4.2, 1.1) * (Y > 8.5) + .6 * E.paso(6.9, 7.5, A) * E.g(Z + 1.6, 3) * (Y < 2) + .3 * E.g(A, 2) * E.g(Z + 10, 1.4) * (Y > 6), 0, 1)
    K *= 1 + .07 * ruido(v, .8, 1)[:, None] + .05 * ruido(v, 3.5, 2)[:, None]; K = K * (1 - roj[:, None] * .5) + K * np.array([1.12, .74, .68]) * roj[:, None] * .5; gris = K.mean(1, keepdims=True); K = gris + (K - gris) * .76
    up, lo, uu = E.rendija(q, e, A, Z); c0 = E.ojo_c(q); oj = E.g(np.sqrt((A - c0[0])**2 / 2.6 + (Z + .3)**2 / 1.5), 1.05) * (Y > 5); K *= (1 - (.2 + .25 * q['bolsa'] * .7) * oj[:, None] * np.array([.75, 1.05, .95]))
    if q.get('maquilla'): som = E.g(Z - up - .35, .55) * E.paso(1.4, .8, np.abs(uu)) * (Y > 5.5); K = K * (1 - .62 * som[:, None]) + np.array([.05, .025, .03]) * .6 * som[:, None]
    bw = 2.45 * q['boca'] * (1 + .2 * e['sonrisa'] - .1 * e['tension']); u = np.clip(A / bw, 0, 1.4); com = .55 * e['sonrisa'] * u**2 - .35 * max(0, -e['sonrisa']) * u**2 + .18 * e['asim'] * np.sign(X) * u; ba = e['abre'] * 1.9; ar = 1 - np.clip(u, 0, 1)**2.2; cae = 1 - .82 * np.clip(u, 0, 1)**2
    zl = mz + com; ls = zl + 1.12 * q['labio'] * (1 - .2 * e['sonrisa']) * cae + .13 * (E.g(A - .55, .4) - .9 * E.g(A, .28)); li = zl - ba * ar - 1.28 * q['labio'] * (1 - .15 * e['sonrisa']) * cae
    lab = E.paso(.1, -.12, Z - ls) * E.paso(-.14, .1, Z - li) * E.paso(1.04, .94, u) * (Y > 5.5); cl = lin(q['labial']) if 'labial' in q else np.clip(piel * np.array([.74, .44, .44]), 0, 1); fz = .92 if 'labial' in q else .72; K = K * (1 - fz * lab[:, None]) + cl * fz * lab[:, None]
    dentro = (Y < 8.0 - .1 * u * u) * E.paso(1.0, .9, u) * (Z < zl + .3) * (Z > zl - ba * ar - .5) * (Y > 5) * (ba > .1); K = np.where(dentro[:, None] > .5, np.array([.1, .02, .02]), K)
    K *= (1 - .35 * E.g(Z + 7.15 * L - com, .13) * E.paso(1.02, .9, u) * (Y > 6))[:, None]
    if q.get('pecas'): f = E.paso(.55, .8, ruido(v, 9, 7) + .4 * ruido(v, 17, 8)) * E.g(Z + 2.6, 1.7) * (Y > 5.5); K *= 1 - .3 * f[:, None] * np.array([.6, 1, 1.1])
    if q['edad'] > .6: f = E.paso(.6, .85, ruido(v, 5, 9) + .3 * ruido(v, 11, 4)); K *= 1 - .16 * f[:, None]
    if q.get('cicatriz'): f = E.g((X - 3.9) + .45 * (Z - 1.8), .12) * E.g(Z - 1.8, 1.9) * (Y > 4); K = K * (1 - .6 * f[:, None]) + np.array([.75, .42, .36]) * .6 * f[:, None]
    if q.get('grasa'): f = E.paso(.0, .55, ruido(v, 2.3, 5) + .5 * ruido(v, 6, 6)) * E.g(X - 4.6, 1.7) * E.g(Z + 4.2, 1.7) * (Y > 2); K *= 1 - .72 * f[:, None]
    bt, bl = q.get('barba', ('', 0)); mb = np.zeros(len(v)); bajo = np.interp(A, [0, 2.2, 3.4, 5.0, 6.6], [-8.9, -8.2, -6.9, -5.6, -2.2]); men = E.paso(.35, -.35, Z - bajo) * E.paso(-15.2, -12.2, Z) * E.paso(-.6, 1.2, Y + .16 * (Z + 6)) ; big = E.paso(.1, .4, Z - ls) * E.paso(-4.95 * q['narizl'], -5.4 * q['narizl'], Z) * E.paso(3.5, 2.6, A) * (Y > 6); mos = E.paso(-.05, .35, li - Z) ; quita = E.paso(.0, .25, Z - ls) + E.paso(.0, .25, li - Z) + E.paso(1.02, 1.12, u)
    if bt in ('corta', 'larga', 'sombra'): mb = np.clip(np.maximum(men, big * 1.) , 0, 1) * np.clip(quita, 0, 1); pa = E.paso(1.0, 1.25, u) * E.paso(-4.6, -5.6, Z) * E.paso(4.2, 3.2, A) * (Y > 5) ; mb = np.maximum(mb, pa * np.clip(quita, 0, 1))
    if bt == 'bigote': mb = big * np.clip(quita, 0, 1)
    K *= 1 - (.3 if bt in ('corta', 'larga') else .16) * mb[:, None] * np.array([1.05, .95, .85]); hay = cuero(v, q, .6 if id == 'E' else .3 if id == 'K' else 0)
    calvo = q['pelo'] == 'calvo'
    if calvo: hay = hay * E.paso(4.6, 3.2, Z) * (Y < 2.8)
    tin = lin(q['tinte'][0]); hc = np.clip(hay * (.4 if calvo else .8), 0, 1)[:, None]; K = K * (1 - hc) + (tin * .6 + piel * .15) * hc
    m, p = mat('piel', rug=.54); at = nodo(m, 'ShaderNodeVertexColor', layer_name='col'); ln = m.node_tree.links; ln.new(at.outputs[0], p.inputs['Base Color']); p.inputs['Subsurface Weight'].default_value = .13; p.inputs['Subsurface Radius'].default_value = (.8, .36, .22); p.inputs['Subsurface Scale'].default_value = .55; p.inputs['Specular IOR Level'].default_value = .42
    tc = nodo(m, 'ShaderNodeTexCoord'); a = nodo(m, 'ShaderNodeTexVoronoi'); a.inputs['Scale'].default_value = 5.2; b = nodo(m, 'ShaderNodeTexNoise'); b.inputs['Scale'].default_value = 1.7; b.inputs['Detail'].default_value = 5; b1 = nodo(m, 'ShaderNodeBump'); b1.inputs['Strength'].default_value = .16; b1.inputs['Distance'].default_value = .05; b2 = nodo(m, 'ShaderNodeBump'); b2.inputs['Strength'].default_value = .12 + .16 * q['edad']; b2.inputs['Distance'].default_value = .12
    ln.new(tc.outputs['Object'], a.inputs['Vector']); ln.new(tc.outputs['Object'], b.inputs['Vector']); ln.new(a.outputs['Distance'], b1.inputs['Height']); ln.new(b.outputs['Fac'] if 'Fac' in b.outputs else b.outputs[0], b2.inputs['Height']); ln.new(b1.outputs[0], b2.inputs['Normal']); ln.new(b2.outputs[0], p.inputs['Normal'])
    pone(v, c, m, np.clip(K, .003, 1), 'cabeza')
    # ---- ojos
    ir = lin(q['iris']); mo, po = mat('ojo', rug=.06); t = nodo(mo, 'ShaderNodeTexCoord'); s = nodo(mo, 'ShaderNodeSeparateXYZ'); ac = nodo(mo, 'ShaderNodeMath', operation='ARCCOSINE'); dv = nodo(mo, 'ShaderNodeMath', operation='DIVIDE'); dv.inputs[1].default_value = 1.22; rp = nodo(mo, 'ShaderNodeValToRGB'); l2 = mo.node_tree.links; l2.new(t.outputs['Object'], s.inputs[0]); l2.new(s.outputs['Z'], dv.inputs[0]); l2.new(dv.outputs[0], ac.inputs[0]); l2.new(ac.outputs[0], rp.inputs[0]); l2.new(rp.outputs[0], po.inputs['Base Color'])
    el = rp.color_ramp.elements; el[0].color = (.002, .002, .002, 1); el[0].position = .19; el[1].color = (*(lin('#c9beb4')), 1); el[1].position = .53
    for ps, cc in ((.2, ir * .6), (.33, ir * 1.5), (.43, ir * .8), (.475, ir * .1)): x = el.new(ps); x.color = (*np.clip(cc, 0, 1), 1)
    for k in (-1, 1):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1.22, segments=64, ring_count=48); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(mo); o.location = (k * c0[0], c0[1], c0[2]); an = np.radians(q['giro']); mira = Vector((np.sin(-an) * -.55 + e['mirax'] * .5 - k * .03, 1.0, -.02 + e['miraz'] * .6)); o.rotation_euler = mira.to_track_quat('Z', 'Y').to_euler()
    if ba > .1:
        xs, zs = np.meshgrid(np.linspace(-2.1, 2.1, 90), np.linspace(0, 1, 12), indexing='ij'); dy = 7.75 - .27 * xs**2 + .05 * np.abs(np.cos(xs * 3.6)); vd = np.stack([xs, dy, -7.15 * L + .22 - .85 * zs * (1 - .04 * np.abs(np.sin(xs * 3.6)))], 2).reshape(-1, 3); i = np.arange(90 * 12).reshape(90, 12); f = np.r_[np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:]], 2).reshape(-1, 3), np.stack([i[:-1, :-1], i[1:, 1:], i[:-1, 1:]], 2).reshape(-1, 3)]
        mdi, _ = mat('dientes', lin('#cbbfa9'), .25); pone(vd, f, mdi, None, 'dientes')
    # ---- cejas, pestañas, barba y pelo
    a_, b_, mz_ = q['tinte']; mp = m_pelo(a_, b_, mz_); mc = m_pelo(a_ if id not in 'L' else '#9b938c', b_, mz_ * .5); lev = e['cejas'] * .5; ce = e['ceno']; ux = np.clip((A - 1.35) / 3.7, 0, 1); zb = 1.75 + lev + .62 * np.sin(ux * 2.2) - .35 * ce * (1 - ux) + .3 * max(0, -e['sonrisa']) * (1 - ux) * (e['ojos'] < .8) + .45 * e['asim'] * (X > 0) * .8
    pc = E.g(Z - zb, .3 * (1.15 - .6 * ux) * q['ceja']) * E.paso(1.2 - .25 * ce, 1.7, A) * E.paso(5.2, 4.3, A) * (Y > 4.5)
    if q.get('ceja_corte'): pc *= 1 - E.g(X - 4.1, .13)
    R, N = siembra(v, c, n, pc, int(620 * q['ceja']), r); sg = np.sign(R[:, 0:1]); uxr = np.clip((np.abs(R[:, 0:1]) - 1.35) / 3.7, 0, 1); d = np.c_[sg[:, 0] * (.35 + .75 * uxr[:, 0]), np.zeros(len(R)), .85 - 1.1 * uxr[:, 0]] + N * .32 + r.normal(0, .14, R.shape); t = np.linspace(0, 1, 5)[None, :, None]; hebras(R[:, None] + d[:, None] * t * .62 * r.uniform(.7, 1.1, (len(R), 1, 1)) - np.array([0, .25, .0]) * t**2 * .3, mc, .022, .3, 'cejas')
    pe = np.zeros((0, 6, 3)); fem = id in 'MLOV'; md, _ = mat('pestanas', (.01, .008, .008), .4)
    for k in (-1, 1):
        us = np.linspace(-.96, .98, 85 if fem else 60); xs = c0[0] + us * 1.62 * q['ojo']; zu, zd, _ = E.rendija(q, e, xs.astype('f'), xs.astype('f') * 0); yy = c0[1] + np.sqrt(np.maximum(1.36**2 - (xs - c0[0])**2 - zu**2, .15)); la = (.68 if fem else .42) * (.55 + .45 * (us + 1) / 2) * r.uniform(.8, 1.1, len(us)); t = np.linspace(0, 1, 6)[None]
        pe = np.r_[pe, np.stack([k * (xs[:, None] + us[:, None] * la[:, None] * t * .65), yy[:, None] + la[:, None] * (t - .25 * t * t), zu[:, None] - .02 + la[:, None] * (t * t * .85 - .22 * t)], 2)]
    hebras(pe, md, .021 if fem else .014, .2, 'pestanas')
    if bt:
        cant = dict(corta=9000, larga=15000, sombra=2600, bigote=2600)[bt]; R, N = siembra(v, c, n, mb, cant, r); baja = np.array([0, .12, -1.])
        def ru(p, t): o = np.tile(baja, (len(p), 1)); o[:, 0] += np.sign(p[:, 0]) * np.where(p[:, 2] > mz, .75, 0) + p[:, 0] * (-.05 if bt == 'larga' else .02); return o
        la = np.full(len(R), bl) * (np.interp(np.abs(R[:, 0]), [0, 2.6, 4.6, 6], [1.7, 1.4, .55, .28]) * np.where(R[:, 2] < -8, 1, .6) if bt == 'larga' else 1); hebras(peina(R, N, q, e, r, la, ru, 7, .3 if bt != 'sombra' else .2, piso=.02, sep=.05, mech=0 if bt in ('sombra', 'corta') else 500), mp, .02 if bt != 'sombra' else .012, .3, 'barba')
    st = q['pelo']; Rm, Nm = siembra(v, c, n, hay, dict(corto=15000, rizo=15000, trasero=9000, mono=16000, melena=26000, calvo=5000, lado=20000, coleta=17000, copete=19000)[st], r)
    if q.get('tocado') == 'gorra': k = Rm[:, 2] < 3.6; Rm, Nm = Rm[k], Nm[k]
    if st == 'corto': H = peina(Rm, Nm, q, e, r, np.interp(Rm[:, 2], [-4, 3, 7], [.8, 1.6, 4.2]), lambda p, t: np.c_[-.5 * (p[:, 2] > 5), -.75 + 0 * p[:, 1], -.35 - .6 * (p[:, 2] < 5)], 9, .4, .3, mech=900, sep=.35)
    if st == 'calvo': H = peina(Rm, Nm, q, e, r, 1.0, lambda p, t: np.c_[p[:, 0] * 0, -.6 + 0 * p[:, 1], -.8 + 0 * p[:, 1]], 6, .35, 0, mech=500, sep=.1)
    if st == 'rizo': H = peina(Rm, Nm, q, e, r, np.interp(Rm[:, 2], [0, 3.6, 5.5, 8], [.35, .5, 2.6, 5.2]), lambda p, t: r.normal(0, .25, p.shape) + np.c_[p[:, 0] * .05, p[:, 1] * .04 + .12, 0 * p[:, 0]], 16, 1.5, .7, 3.2, .34, 420, .1, .3)
    if st == 'trasero': k = (Rm[:, 1] < -2) | (Rm[:, 2] < .5); H = peina(Rm[k], Nm[k], q, e, r, 11., lambda p, t: np.c_[p[:, 0] * .035, -.1 + 0 * p[:, 1], -1.2 + 0 * p[:, 0]], 22, .35, .4, 7., .42, 260, .2, .6)
    if st in ('mono', 'coleta'):
        fin = np.array([0, -10.2, 5.2]) if st == 'mono' else np.array([0, -10.8, .5]); dd = np.linalg.norm(Rm - fin, axis=1)
        def ru(p, t): f = fin - p; return f / (np.linalg.norm(f, axis=1, keepdims=True) + 1e-6)
        H = peina(Rm, Nm, q, e, r, dd * 1.12, ru, 13, .3, 0, mech=700, piso=.1, sep=.45); H[:, -1] = fin + r.normal(0, .5, (len(H), 3))
        if st == 'mono': k = 3500; a = r.uniform(0, 6.3, k); b = r.uniform(0, 6.3, k); s = np.linspace(0, 2.2, 13)[None]; R0 = 2.0; rr = r.uniform(.6, 1.45, k)[:, None]; th = a[:, None] + s; ph = b[:, None] + s * .8; H2 = np.stack([(R0 + rr * np.cos(ph)) * np.cos(th), -rr * np.sin(ph) * .9, (R0 + rr * np.cos(ph)) * np.sin(th)], 2) + fin + [0, -.4, .6]
        else: k = 4000; H2 = np.zeros((k, 13, 3)); p = fin + r.normal(0, .55, (k, 3)); H2[:, 0] = p; dr = r.normal(0, .1, (k, 3)); [H2.__setitem__((slice(None), i), H2[:, i - 1] + (np.array([.1, -.35 + i * .04, -1.]) + dr) * 1.1) for i in range(1, 13)]
        H = np.r_[H, H2]
    if st == 'melena':
        ry = 2.2
        def ru(p, t): s = np.where(p[:, 0] > ry, 1., -1.); arr = E.paso(6.6, 3.5, np.abs(p[:, 0])) * E.paso(1.5, 6, p[:, 2]); return np.c_[s * 1.6 * arr - .06 * p[:, 0] * (p[:, 2] < -2) * (np.abs(p[:, 0]) > 7), -.35 * E.paso(1, 6, p[:, 1]) - .05, -1.0 + .5 * arr]
        H = peina(Rm, Nm, q, e, r, np.interp(Rm[:, 2], [-6, 0, 8], [11, 17, 25]), ru, 26, .12, .5, 1.1, .22, 420, .25, .6)
    if st == 'lado':
        H = peina(Rm, Nm, q, e, r, np.interp(Rm[:, 2] + .35 * Rm[:, 0], [-2, 3.2, 5, 8], [1.0, 1.4, 5., 8.]), lambda p, t: np.c_[np.where((p[:, 2] > 2) & (p[:, 0] > -5.6), -1.2, .1), .16 * (p[:, 1] > 0) - .28, -.25 - 1.2 * E.paso(6.5, 1.5, p[:, 2])], 16, .35, .45, .8, .24, 300, .12, .7)
    if st == 'copete': H = peina(Rm, Nm, q, e, r, np.interp(Rm[:, 2] + .25 * Rm[:, 1], [-1, 4, 7, 9], [.6, 1.1, 5.0, 7.5]), lambda p, t: np.c_[-.25 + .05 * p[:, 0], (.75 - 2.4 * t) * (p[:, 2] > 5) - .35, .85 * (1 - 1.6 * t) * (p[:, 2] > 5)], 13, 1.1, .1, 1.0, .22, 420, .15, 1.2)
    if q.get('mechon'): k = (np.abs(Rm[:, 0] - 3.0) < .62) & (Rm[:, 1] > 1); hebras(H[k], m_pelo('#c9c4c8', '#c9c4c8', 0), .022, .4, 'mechon'); H = H[~k]
    hebras(H, mp, .021 if st != 'rizo' else .024, .45)
    # ---- ropa y accesorios
    col = lin(q['color']); caja = ((-19.8, 19.8), (-12.5, 12.5), (-34, -9.5)); vr, cr = E.malla(q, e, .17 if ancho_ > 400 else .34, caja, E.cuerpo); vr = vr.astype(float); K = np.tile(col, (len(vr), 1)); XX, YY, ZZ = vr.T
    if q['ropa'] == 'flores': f = E.paso(.25, .42, ruido(vr, 1.15, 11) * ruido(vr, .8, 12) * 3); K = K * (1 - f[:, None]) + lin('#c9a679') * f[:, None]; f = E.paso(.4, .5, ruido(vr, 1.6, 14)); K = K * (1 - f[:, None] * .6) + lin('#1c1a22') * f[:, None] * .6
    if q['ropa'] == 'piloto': f = (np.abs(np.abs(XX) - 10.5 * q['hombro'] + 1.6) < .8); K[f] = lin('#ded6ca'); K[(ZZ > -15.4) & (np.hypot(XX, YY + 2) < 7.6)] = lin('#1c1a1f'); K[np.abs(XX) < .3] = lin('#1c1a1f')
    if q['ropa'] == 'overol': f = ~((np.abs(np.abs(XX) - 7.2 + .08 * (ZZ + 30)) < 1.6) | ((np.abs(XX) < 8.3) & (ZZ < -26))); K[f] = lin('#8d8a84')
    if 'saco' in q: f = (np.abs(XX) > np.maximum(1.2, (ZZ + 31) * .62)) | (YY < -1.5); K[f & (ZZ < -15.0)] = lin(q['saco'])
    if 'corbata' in q: f = (np.abs(XX) < 1.0 + .06 * (-22 - ZZ).clip(0)) & (ZZ < -19.5) & (YY > 0); K[f] = lin(q['corbata'])
    K *= 1 + .06 * ruido(vr, .9, 21)[:, None]; mr, pr = mat('ropa', rug=.82); at = nodo(mr, 'ShaderNodeVertexColor', layer_name='col'); mr.node_tree.links.new(at.outputs[0], pr.inputs['Base Color']); pr.inputs['Sheen Weight'].default_value = .25; no = nodo(mr, 'ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 3.; bu = nodo(mr, 'ShaderNodeBump'); bu.inputs['Strength'].default_value = .25; bu.inputs['Distance'].default_value = .1; tc = nodo(mr, 'ShaderNodeTexCoord'); l3 = mr.node_tree.links; l3.new(tc.outputs['Object'], no.inputs['Vector']); l3.new(no.outputs[0], bu.inputs['Height']); l3.new(bu.outputs[0], pr.inputs['Normal'])
    if len(vr): pone(vr, cr, mr, K, 'ropa')
    if q['ropa'] == 'blazer': vb, cb = E.malla({**q, 'ropa': 'escote', 'grueso': .12}, e, .3, caja, E.cuerpo); pone(vb, cb, mr, np.tile(lin('#8d8478'), (len(vb), 1)), 'blusa')
    if 'tocado' in q:
        vt, ct = E.malla(q, e, .16, ((-11.5, 11.5), (-13.5, 16.5), (-10.5, 13.5)), E.tocado); vt = vt.astype(float); K = np.tile(lin(q['tinta']), (len(vt), 1))
        if q['tocado'] == 'panuelo': f = E.paso(.42, .55, ruido(vt, 2.4, 31)); K = K * (1 - f[:, None] * .7) + lin('#d9cdb8') * f[:, None] * .7
        if q['tocado'] == 'audifonos': K[(np.abs(vt[:, 0]) > 9.3)] = lin('#b58a2c')
        mt, pt = mat('tocado', rug=.8 if q['tocado'] != 'audifonos' else .35); at = nodo(mt, 'ShaderNodeVertexColor', layer_name='col'); mt.node_tree.links.new(at.outputs[0], pt.inputs['Base Color']); pone(vt, ct, mt, K, 'tocado')
    if q.get('aretes'):
        ma, _ = mat('oro', (.75, .5, .16) if id != 'O' else (.8, .78, .75), .2, Metallic=1.)
        for k in (-1, 1):
            if id == 'M': bpy.ops.mesh.primitive_torus_add(major_radius=1.15, minor_radius=.1, location=(k * 7.5 * w, -.4, -5.6), rotation=(0, 1.57, .4))
            else: bpy.ops.mesh.primitive_uv_sphere_add(radius=.36, location=(k * 7.35 * w, -.2, -4.5))
            bpy.context.object.data.materials.append(ma); bpy.ops.object.shade_smooth()
    if 'gafas' in q:
        red = q['gafas'] == 'redondo'; mg, _ = mat('pasta', (.012, .01, .012) if not red else (.32, .2, .08), .25, Metallic=0. if not red else .8); gr = .19 if not red else .1; Yf = c0[1] + 2.55
        def tubo(pts, cerrado=False, g_=gr):
            cu = bpy.data.curves.new('g', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = g_; cu.bevel_resolution = 4; s = cu.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = cerrado; [setattr(s.points[i], 'co', (*p, 1)) for i, p in enumerate(pts)]; cu.materials.append(mg); o = bpy.data.objects.new('g', cu); bpy.context.scene.collection.objects.link(o)
        for k in (-1, 1):
            t = np.linspace(0, 2 * np.pi, 48, endpoint=False); ex = .5 if not red else 1.; W, Hh = (2.55, 1.75) if not red else (2.2, 2.05); xx = np.sign(np.cos(t)) * np.abs(np.cos(t))**ex * W; zz = np.sign(np.sin(t)) * np.abs(np.sin(t))**ex * Hh - .35 + (.1 * np.abs(xx) / W); xx = xx + .15
            tubo([(k * (c0[0] + x_), Yf - .035 * (x_ + 2.4)**2 * .9, z_) for x_, z_ in zip(xx, zz)], True); tubo([(k * (c0[0] + W + .15), Yf - 1.0, .3), (k * 7.3 * w, 5.0, .5), (k * 7.5 * w, .4, .35), (k * 7.35 * w, -2.2, -1.2)])
        tubo([(-(c0[0] - W + .15), Yf + .05, .1), (0, Yf + .35, .35), (c0[0] - W + .15, Yf + .05, .1)])
def luz(p, w, t, col=(1, 1, 1), a=(0, 0, -3)):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = w; l.size = t; l.color = col; o = bpy.data.objects.new('l', l); bpy.context.scene.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(a) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
ancho_ = 0
def foto(id, gesto, ruta, ancho, muestras):
    global ancho_; ancho_ = ancho
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; persona(id, gesto, .085 if ancho > 500 else .11)
    g = np.radians(ELENCO[id]['giro']); f = np.array([np.sin(g), np.cos(g), 0]); lado = np.array([np.cos(g), -np.sin(g), 0]) * (1 if g > 0 else -1)
    def P(ad, la, al): return tuple(f * ad + lado * la + np.array([0, 0, al]))
    luz(P(42, -46, 34), 62000, 16, (1, .93, .84)); luz(P(40, 55, 2), 9000, 50, (.72, .84, 1)); luz(P(-42, 34, 26), 60000, 14, (.75, .87, 1)); luz(P(-40, -40, 14), 16000, 14, (1, .72, .5))
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.05, .055, .07, 1)
    ca = bpy.data.cameras.new('c'); ca.lens = 85; ca.sensor_width = 36; o = bpy.data.objects.new('c', ca); s.collection.objects.link(o); s.camera = o; p = Vector(tuple(f * 104 + np.array([0, 0, 1.0]))); al = Vector((0, 0, -5.4)); o.location = p; o.rotation_euler = (al - p).to_track_quat('-Z', 'Y').to_euler()
    s.render.engine = 'CYCLES'; s.cycles.samples = muestras; s.cycles.use_denoising = True; s.cycles.max_bounces = 5; s.render.film_transparent = True; s.render.resolution_x = ancho; s.render.resolution_y = ancho * 6 // 5; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .1; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = ruta; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('HILOS', '4')); bpy.ops.render.render(write_still=True)
if __name__ == '__main__':
    sal, an, mu = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
    for k in sys.argv[4:]: i, g = k.split(':'); foto(i, g, f'{sal}/{i}-{g}.png', an, mu)
