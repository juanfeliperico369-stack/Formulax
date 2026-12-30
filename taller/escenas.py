"""Punto de Fuga · taller/escenas.py <piezas> <salida> <ancho> <muestras> [escenas…] — los lugares de la novela, armados con los carros y edificios del juego.
Blender (bpy) pone la luz y la cámara; cada mueble está hecho aquí con cajas, cilindros y curvas."""
import sys, os, json, math, bpy, numpy as np
from mathutils import Vector
D, SAL, AN, MU = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
def lin(h): c = np.array([(h >> 16 & 255), (h >> 8 & 255), h & 255]) / 255; return np.where(c < .04, c / 12.92, ((c + .055) / 1.055)**2.4)
MA = {}
def mat(col, rug=.6, luz=0., metal=0., grano=0., capa=0., vidrio=0.):
    k = (col, rug, luz, metal, grano, capa, vidrio)
    if k in MA: return MA[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; c = (*lin(col), 1); b.inputs['Base Color'].default_value = c; b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = capa; b.inputs['Transmission Weight'].default_value = vidrio
    if luz: b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = luz
    if grano:
        n = m.node_tree.nodes; l = m.node_tree.links; t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = grano; t.inputs['Detail'].default_value = 8; g = n.new('ShaderNodeNewGeometry'); l.new(g.outputs['Position'], t.inputs['Vector']); r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .35; e[1].position = .7; e[0].color = (*(lin(col) * .55), 1); e[1].color = (*np.clip(lin(col) * 1.3, 0, 1), 1); f = t.outputs.get('Fac') or t.outputs[0]; l.new(f, r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color']); u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .3; u.inputs['Distance'].default_value = .05; l.new(f, u.inputs['Height']); l.new(u.outputs[0], b.inputs['Normal'])
    MA[k] = m; return m
def pon(o, m): o.data.materials.append(m); return o
def caja(x, y, z, a, b, c, m, gz=0, gx=0, bis=.0): bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + c / 2), rotation=(gx, 0, gz)); o = bpy.context.object; o.scale = (a, b, c); bpy.ops.object.transform_apply(location=False, rotation=False); (bis and [setattr(d := o.modifiers.new('b', 'BEVEL'), 'width', bis), setattr(d, 'segments', 3)]); return pon(o, m)
def cil(x, y, z, r, h, m, r2=None, rot=(0, 0, 0), n=32): bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r if r2 is None else r2, depth=h, vertices=n, location=(x, y, z + (h / 2 if rot == (0, 0, 0) else 0)), rotation=rot); o = bpy.context.object; bpy.ops.object.shade_auto_smooth(angle=.8); return pon(o, m)
def bola(x, y, z, r, m, e=(1, 1, 1)): bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, y, z), segments=32, ring_count=20); o = bpy.context.object; o.scale = e; bpy.ops.object.shade_smooth(); return pon(o, m)
def trazo(P, g, m, cerrado=False, liso=True):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = g; s = c.splines.new('NURBS' if liso else 'POLY'); s.points.add(len(P) - 1); s.use_cyclic_u = cerrado; [setattr(s.points[i], 'co', (*p, 1)) for i, p in enumerate(P)]
    if liso: s.use_endpoint_u = True; s.order_u = 3
    c.materials.append(m); o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); return o
def foco(p, a, w, col=(1, 1, 1), ang=50, tam=.2): l = bpy.data.lights.new('f', 'SPOT'); l.energy = w; l.color = col; l.spot_size = math.radians(ang); l.spot_blend = .6; l.shadow_soft_size = tam; o = bpy.data.objects.new('f', l); o.location = p; o.rotation_euler = (Vector(a) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
def panel(p, a, w, t, col=(1, 1, 1), t2=None): l = bpy.data.lights.new('a', 'AREA'); l.energy = w; l.color = col; l.shape = 'RECTANGLE'; l.size = t; l.size_y = t2 or t; o = bpy.data.objects.new('a', l); o.location = p; o.rotation_euler = (Vector(a) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
def sol(az, al, w, col=(1, 1, 1), t=.5): l = bpy.data.lights.new('s', 'SUN'); l.energy = w; l.color = col; l.angle = math.radians(t); o = bpy.data.objects.new('s', l); d = Vector((math.sin(az) * math.cos(al), math.cos(az) * math.cos(al), math.sin(al))); o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
def cielo(arriba, abajo, w=1., humo=0., hcol=(1, 1, 1)):
    s = bpy.context.scene; m = bpy.data.worlds.new('w'); s.world = m; m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Background']; b.inputs[1].default_value = w; t = n.new('ShaderNodeTexCoord'); x = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .0; e[0].color = (*abajo, 1); e[1].position = .45; e[1].color = (*arriba, 1); no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 3.2; no.inputs['Detail'].default_value = 7; mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 4); l.new(t.outputs['Generated'], mp.inputs[0]); l.new(mp.outputs[0], no.inputs['Vector']); a = n.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = .35; l.new(no.outputs[0], a.inputs[0]); su = n.new('ShaderNodeMath'); su.operation = 'SUBTRACT'; su.inputs[1].default_value = .17; l.new(t.outputs['Generated'], x.inputs[0]); l.new(x.outputs['Z'], su.inputs[0]); l.new(su.outputs[0], a.inputs[2]); l.new(a.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs[0])
    if humo: caja_h = bpy.data.materials.new('h'); caja_h.use_nodes = True; nn = caja_h.node_tree.nodes; nn.clear(); o = nn.new('ShaderNodeOutputMaterial'); v = nn.new('ShaderNodeVolumeScatter'); v.inputs['Density'].default_value = humo; v.inputs['Color'].default_value = (*hcol, 1); v.inputs['Anisotropy'].default_value = .35; caja_h.node_tree.links.new(v.outputs[0], o.inputs['Volume']); caja(0, 20, -2, 160, 160, 40, caja_h)
def ventanas(luz):
    """fachada con ventanas: unas prendidas y otras no"""
    k = ('v', luz)
    if k in MA: return MA[k]
    m = bpy.data.materials.new('v'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; b.inputs['Roughness'].default_value = .7
    def M(op, a, c=None, d=None):
        x = n.new('ShaderNodeMath'); x.operation = op
        for i, q in enumerate((a, c, d)):
            if q is None: continue
            if isinstance(q, (int, float)): x.inputs[i].default_value = q
            else: l.new(q, x.inputs[i])
        return x.outputs[0]
    g = n.new('ShaderNodeNewGeometry'); s = n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'], s.inputs[0]); nn = n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Normal'], nn.inputs[0]); u = M('DIVIDE', M('ADD', s.outputs[0], s.outputs[1]), 2.3); z = M('DIVIDE', s.outputs[2], 3.1); fu, fz = M('FRACT', u), M('FRACT', z); d = M('MULTIPLY', M('MULTIPLY', M('GREATER_THAN', fu, .24), M('LESS_THAN', fu, .76)), M('MULTIPLY', M('GREATER_THAN', fz, .28), M('LESS_THAN', fz, .8))); d = M('MULTIPLY', d, M('LESS_THAN', M('ABSOLUTE', nn.outputs[2]), .5)); c = n.new('ShaderNodeCombineXYZ'); l.new(M('FLOOR', u), c.inputs[0]); l.new(M('FLOOR', z), c.inputs[1]); w = n.new('ShaderNodeTexWhiteNoise'); l.new(c.outputs[0], w.inputs[0]); pr = M('MULTIPLY', d, M('GREATER_THAN', w.outputs[0], .55)); at = n.new('ShaderNodeVertexColor'); at.layer_name = 'col'; mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; l.new(d, mx.inputs[0]); l.new(at.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (.03, .04, .06, 1); l.new(mx.outputs[2], b.inputs['Base Color']); r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (1, .55, .22, 1); r.color_ramp.elements[1].color = (.8, .85, 1, 1); r.color_ramp.elements[0].position = .6; r.color_ramp.elements[1].position = 1; l.new(w.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Emission Color']); l.new(M('MULTIPLY', pr, luz), b.inputs['Emission Strength']); MA[k] = m; return m
def pieza(n, x, y, z=0, g=0, e=1, luz=0., faros=0., tinte=None):
    """una pieza del juego (y arriba) puesta en la escena (z arriba)"""
    q = json.load(open(f'{D}/{n}.json')); p = np.array(q['p']).reshape(-1, 3); c = np.array(q['c']).reshape(-1, 3); t = np.array(q['t']).reshape(-1, 3)[:, 0]; no = np.array(q['n']).reshape(-1, 3); v = np.stack([-p[:, 0], p[:, 2], p[:, 1]], 1); no = np.stack([-no[:, 0], no[:, 2], no[:, 1]], 1); f = np.arange(len(v)).reshape(-1, 3); fuera = (t[:, None] > 17.5)[:, 0]; f, t = f[~fuera], t[~fuera]; cr = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); al = (cr * no[f].sum(1)).sum(1) < 0; f[al] = f[al][:, ::-1]; c = np.where(c < .04, c / 12.92, ((c + .055) / 1.055)**2.4)
    M = bpy.data.meshes.new(n); M.from_pydata(v.tolist(), [], f.tolist()); a = M.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[c, np.ones(len(c))].astype('f').ravel()); M.normals_split_custom_set(no[f.ravel()].tolist()); T = np.where(t > 8.5, t - 9, t).round().astype(int); ix = {0: 0, 1: 1, 2: 2, 6: 3, 7: 4}; M.polygons.foreach_set('material_index', np.array([ix.get(k, 0) for k in T], 'i'))
    def vc(rug, capa=0, em=0):
        k = ('vc', rug, capa, em)
        if k not in MA:
            m = bpy.data.materials.new('vc'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rug; b.inputs['Coat Weight'].default_value = capa; w = m.node_tree.nodes.new('ShaderNodeVertexColor'); w.layer_name = 'col'; m.node_tree.links.new(w.outputs[0], b.inputs['Base Color'])
            if em: m.node_tree.links.new(w.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = em
            MA[k] = m
        return MA[k]
    for m in (vc(.75), ventanas(luz) if luz else vc(.6), vc(.3, 0, faros or .4), vc(.28, 1), mat(0x0a0e14, .04, 0, 0, 0, 1)): M.materials.append(m)
    o = bpy.data.objects.new(n, M); o.location = (x, y, z); o.rotation_euler = (0, 0, g); o.scale = (e, e, e); bpy.context.scene.collection.objects.link(o); return o
def camara(p, a, f=35, foco_=None, ap=2.8): c = bpy.data.cameras.new('c'); c.lens = f; o = bpy.data.objects.new('c', c); o.location = p; o.rotation_euler = (Vector(a) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o; c.dof.use_dof = True; c.dof.focus_distance = foco_ or (Vector(a) - Vector(p)).length; c.dof.aperture_fstop = ap
def suelo(m, t=300, z=0): bpy.ops.mesh.primitive_plane_add(size=t, location=(0, 0, z)); return pon(bpy.context.object, m)
TIZA, MADERA, NEGRO = lambda: mat(0xd8dcd0, .9, .25), lambda: mat(0x5a3a26, .45, 0, 0, 3., .2), lambda: mat(0x101014, .5)
def equis(x, y, z, t, g=.03): m = TIZA(); trazo([(x - t, y, z - t), (x + t * .05, y, z), (x + t, y, z + t * 1.05)], g, m); trazo([(x - t * .95, y, z + t), (x, y, z), (x + t * .98, y, z - t)], g, m)
def tablero(y=0): caja(0, y, .9, 5.6, .06, 1.9, mat(0x14251f, .75, 0, 0, 1.3)); [caja(x, y - .03, .84, .1, .1, 2.02, MADERA()) for x in (-2.85, 2.85)]; [caja(0, y - .03, z, 5.8, .12, .09, MADERA()) for z in (.83, 2.8)]
def raiz(x, y, z, k):
    m = TIZA(); g = .016 * k; T = lambda *P: trazo([(x + a * k, y, z + b * k) for a, b in P], g, m)
    T((0, .3), (.08, .02), (.17, .3)); T((.32, .2), (.5, .2)); T((.32, .12), (.5, .12)); T((.62, .2), (.68, .24), (.76, 0), (.86, .5), (1.6, .52)); T((1.1, .22), (.98, .26), (.96, .06), (1.1, .06), (1.1, .24), (1.13, .04)); T((1.22, .14), (1.23, .15)); T((1.36, .24), (1.36, .04)); T((1.36, .16), (1.42, .24), (1.5, .22))
def persona(x, y, g=0, z=0): pieza('persona', x, y, z, g)
E = {}
def esc(f): E[f.__name__] = f; return f
@esc
def salon():
    cielo((.004, .006, .012), (.01, .012, .02)); suelo(mat(0x4a3a2c, .5, 0, 0, 2.)); caja(0, .1, 0, 14, .1, 4, mat(0x6e6a5c, .9, 0, 0, .8)); tablero(0); raiz(-2.4, -.04, 1.95, 1.); equis(1.6, -.045, 1.8, .42, .022); trazo([(-2.3 + t * .1, -.045, 1.35 + .28 * math.sin(t * .35)) for t in range(24)], .012, TIZA())
    for i in range(3):
        for j in range(3): x, y = (i - 1) * 2.1 - .3, -2.6 - j * 1.7; caja(x, y, .72, 1.2, .55, .04, MADERA(), .04 * (i - j)); [caja(x + a, y + b, 0, .04, .04, .72, mat(0x3a3c40, .4, 0, .8)) for a in (-.55, .55) for b in (-.22, .22)]; caja(x, y - .62, .42, .42, .4, .03, MADERA()); caja(x, y - .82, .45, .42, .03, .45, MADERA())
    panel((0, -.8, 3.6), (0, 0, 1.6), 95, 4, (1, .86, .62), .3); panel((-7, -4, 2.6), (0, -2, .6), 60, 2.5, (.4, .55, .9)); camara((3.4, -8.2, 1.75), (-.2, 0, 1.55), 38, 8.6, 1.8)
@esc
def parqueo():
    cielo((0, 0, 0), (0, 0, 0)); suelo(mat(0x2c2e32, .28, 0, 0, .6)); caja(0, 4, 3.1, 40, 40, .2, mat(0x3c3d40, .9, 0, 0, 1.)); caja(0, 14, 0, 40, .3, 3.2, mat(0x4a4a4c, .9, 0, 0, .7))
    for x in (-8.5, -2.9, 2.9, 8.5):
        for y in (6.6, 12): caja(x, y, 0, .7, .7, 3.2, mat(0x55534e, .85, 0, 0, 1.2)); caja(x, y, .2, .72, .72, .9, mat(0x8a6a1c, .7, 0, 0, 3.))
    for y in (1.5, 7, 12): caja(0, y, 3.0, 2.2, .14, .06, mat(0xdfe8ff, .5, 60 if y != 7 else 6))
    [caja(x, 4.5, .004, .12, 5, .004, mat(0xb0a890, .8)) for x in (-5.6, 0, 5.6)]; pieza('super', .3, 4.6, 0, math.pi - .35, faros=3); pieza('sedan', -5.8, 8.5, 0, math.pi); panel((-3, -3, 2.9), (.4, 4, .6), 60, 1.5, (.7, .82, 1)); foco((4.6, 9, 2.8), (.5, 4.4, .6), 260, (1, .8, .55), 70); camara((-3.4, -4.6, 1.25), (.4, 4.4, .85), 35, 9.4, 1.8)
@esc
def noche():
    cielo((.004, .006, .016), (.05, .022, .02), 1, .006, (.75, .8, 1)); suelo(mat(0x17181b, .22, 0, 0, .8)); [pieza('ladrillo', x, 6, 0, -math.pi / 2, luz=1.5) for x in (13,)]; pieza('casas', -13, 6, 0, math.pi / 2, luz=1.5); pieza('torres', 0, 90, 0, 0, luz=1.6); [caja(s * 6.4, 20, 0, 2.6, 90, .16, mat(0x4a4844, .85, 0, 0, 1.)) for s in (-1, 1)]; [caja(0, y, .004, .14, 2.4, .004, mat(0xa8935a, .7)) for y in range(-8, 60, 6)]
    for y in range(2, 50, 12): s = 1 if y % 24 else -1; cil(s * 5.4, y, 0, .07, 6, NEGRO()); caja(s * 4.6, y, 5.95, 1.6, .16, .08, NEGRO()); caja(s * 4, y, 5.9, .5, .2, .05, mat(0xffb060, .5, 30)); foco((s * 4, y, 5.8), (s * 3.4, y, 0), 700, (1, .6, .28), 110)
    pieza('compacto', -1.6, 3.4, 0, math.pi - .1, faros=14); [foco((-1.6 + s * .6, 1.2, .7), (-1.8 + s * .8, -12, 0), 500, (1, .9, .75), 44) for s in (-1, 1)]; [pieza('camioneta', x, y, 0, math.pi, faros=16) for x, y in ((2.2, 17), (-1.4, 21), (1.6, 27))]; camara((1.9, -5.6, .95), (-.4, 6, 1.35), 32, 9, 2.)
@esc
def oficina():
    cielo((.006, .008, .02), (.05, .03, .03)); suelo(mat(0x241a16, .22, 0, 0, 1.5)); pieza('torres', 0, 55, -46, 0, luz=2.2); [caja(x, 3, 0, .09, .16, 3.6, NEGRO()) for x in np.arange(-6, 6.1, 2)]; caja(0, 3, 3.4, 13, .2, .5, NEGRO()); caja(0, 3, 0, 13, .3, .25, NEGRO()); caja(.6, .4, .72, 3.2, 1.3, .07, mat(0x1a1210, .15, 0, 0, 0, 1), 0, 0, .01); [caja(.6 + s * 1.35, .4, 0, .1, 1.1, .72, mat(0x2a2a2e, .3, 0, 1)) for s in (-1, 1)]
    caja(.3, .15, .79, .3, .42, .012, mat(0xd8d0bc, .8), .2); caja(.34, .17, .803, .29, .41, .004, mat(0xe4dcc8, .8), .07); trazo([(.75, .2, .81), (.93, .02, .82)], .008, mat(0xb08a3c, .25, 0, 1), liso=False); cil(1.65, .6, .79, .11, .02, NEGRO()); trazo([(1.65, .6, .8), (1.7, .7, 1.2), (1.5, .5, 1.42)], .012, mat(0xb08a3c, .25, 0, 1)); cil(1.46, .46, 1.3, .13, .13, mat(0x1c3a30, .4), .06); foco((1.46, .46, 1.32), (1.3, .3, .7), 26, (1, .72, .4), 130, .05)
    caja(.7, 1.7, .5, .72, .14, 1.0, mat(0x4a1f1c, .35, 0, 0, 0, .4), 0, 0, .06); cil(-.5, .5, .79, .045, .1, mat(0xffffff, .02, 0, 0, 0, 0, 1)); cil(-.5, .5, .795, .04, .035, mat(0x8a4a14, .05, 0, 0, 0, 0, .7)); panel((-3.4, -1.6, 2.6), (.4, .6, .9), 110, 1.4, (1, .74, .52)); panel((4.5, 2.4, 3), (.7, 1, .8), 120, 1.2, (.55, .7, 1)); camara((-1.9, -3.4, 1.55), (.55, 1.4, 1.2), 32, 4.4, 1.6)
@esc
def cocina():
    cielo((.5, .62, .8), (.9, .8, .62), 1.2); suelo(mat(0x8a5a3a, .4, 0, 0, 2.)); w = mat(0xb0a07c, .9, 0, 0, 1.); caja(-2.6, 2, 0, 3.2, .15, 4.55, w); caja(2.9, 2, 0, 3.4, .15, 4.55, w); caja(.1, 2, 0, 2.2, .15, 1.15, w); caja(.1, 2, 2.35, 2.2, .15, 2.2, w); [caja(.1 + x, 1.95, 1.15, .06, .1, 1.2, mat(0xd8d0bc, .6)) for x in (-1.1, 0, 1.1)]; caja(.1, 1.95, 1.72, 2.2, .08, .05, mat(0xd8d0bc, .6)); caja(4.6, 0, 0, .15, 6, 4.55, w); caja(1.2, 1.6, 0, 6, .66, .9, mat(0x3c5048, .6)); caja(1.2, 1.58, .9, 6.1, .72, .05, mat(0xc8beaa, .3, 0, 0, 2.))
    ol = mat(0x8a8a88, .3, 0, 1); cil(2.3, 1.55, .95, .22, .26, ol); cil(2.3, 1.55, 1.21, .23, .02, ol); bola(2.3, 1.55, 1.26, .03, NEGRO()); cil(-.75, 1.62, .95, .1, .14, mat(0x9a4a2c, .8)); [bola(-.75 + .1 * math.cos(a), 1.62 + .1 * math.sin(a), 1.2 + .05 * (i % 3), .09, mat(0x4a6a34, .7)) for i, a in enumerate(np.arange(0, 6.2, .8))]
    caja(-.3, -.6, .72, 2.5, 1.2, .05, MADERA(), 0, 0, .01); [caja(-.3 + x, -.6 + y, 0, .07, .07, .72, MADERA()) for x in (-1.1, 1.1) for y in (-.5, .5)]; pl = mat(0xe0d8c8, .25)
    for x, y in ((-.9, -.75), (.2, -.8), (-.35, -.25)): cil(x, y, .77, .08, .02, pl, .15); cil(x + .24, y + .08, .77, .035, .1, mat(0xffffff, .03, 0, 0, 0, 0, 1))
    [bola(-.33 + .06 * i, -.55 + .03 * (i % 2), .82, .045, mat(c, .4)) for i, c in enumerate((0xc8902c, 0x9a3a20, 0xb8a030))]; sol(.35, .5, 4.5, (1, .8, .55), 2); panel((-3, -3, 2.8), (0, 0, .8), 45, 2, (1, .84, .64)); camara((-2.3, -3.6, 1.6), (.15, .7, 1.05), 32, 3.6, 2.)
@esc
def taller():
    cielo((.01, .012, .016), (.02, .02, .02)); suelo(mat(0x33332f, .4, 0, 0, .9)); caja(0, 5, 0, 16, .2, 4.4, mat(0x4e5652, .9, 0, 0, .9)); caja(-6, 0, 0, .2, 12, 4.4, mat(0x4e5652, .9, 0, 0, .9)); mt = mat(0x9a9a98, .3, 0, 1); caja(-2.6, 4.86, 1.5, 3.4, .05, 1.5, mat(0x5a4a36, .8, 0, 0, 2.)); r = np.random.default_rng(3)
    for i in range(12): x = -4 + i * .26; h = .35 + .5 * r.random(); caja(x, 4.8, 2.8 - h, .05, .03, h, mt); cil(x, 4.8, 2.76 - h, .055, .03, mt, rot=(1.57, 0, 0))
    caja(-2.6, 4.4, 0, 3.6, .8, .92, mat(0x6e2a22, .4, 0, 0, 0, .3), 0, 0, .02); [caja(-2.6, 3.99, .16 + k * .24, 3.4, .02, .18, mat(0x84342a, .4, 0, 0, 0, .3)) for k in range(3)]; [cil(3.6 + .1 * (i % 2), 4.2, i * .24, .34, .23, mat(0x121214, .8)) for i in range(5)]; [caja(.9 + s * 1.7, 2.2, 0, .18, .3, 2.9, mat(0x9a7420, .5, 0, 0, 4.)) for s in (-1, 1)]; [caja(.9, 2.2 + s, 1.05, 3.3, .14, .1, mt) for s in (-.8, .8)]; pieza('clasico', .9, 2.2, 1.15, .1 + math.pi)
    trazo([(.9, 1.2, 4.4), (.9, 1.2, 3.1)], .01, NEGRO()); foco((.9, .6, 4.2), (.9, 2, .8), 420, (1, .82, .56), 95); cil(-.9, .9, .95, .02, .3, mat(0xffe2b0, .5, 30)); foco((-.9, .9, 1.1), (.9, 2.2, 1.6), 60, (1, .85, .6), 150); panel((-3.5, -2.5, 3.6), (.6, 2, 1.4), 330, 1.8, (.62, .76, 1)); panel((4.5, -2, 3.2), (.9, 2, 1.6), 200, 1.4, (1, .8, .58)); camara((-3.1, -3.8, 1.5), (.3, 2.6, 1.55), 30, 7, 2.)
def cerro(x, y, a, b, h, m, s=0):
    r = np.random.default_rng(s); n = 46; X, Y = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n)); R = np.hypot(X, Y); Z = np.clip(1 - R, 0, 1)**1.25; Z = Z * (1 + .35 * sum(np.sin(X * f * r.uniform(2, 5) + r.uniform(0, 6)) * np.cos(Y * f * r.uniform(2, 5)) / f for f in (1, 2, 4, 7))); v = np.stack([X * a, Y * b, Z * h - .3], 2).reshape(-1, 3); i = np.arange(n * n).reshape(n, n); f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], 2).reshape(-1, 4); M = bpy.data.meshes.new('c'); M.from_pydata(v.tolist(), [], f.tolist()); o = bpy.data.objects.new('c', M); o.location = (x, y, 0); bpy.context.scene.collection.objects.link(o); [setattr(p, 'use_smooth', True) for p in M.polygons]; pon(o, m); return o
@esc
def montana():
    cielo((.08, .13, .24), (.75, .42, .26), .8, .0035, (.8, .85, 1)); m = mat(0x2c4030, .95, 0, 0, .12); cerro(-60, 130, 120, 70, 70, m, 1); cerro(70, 150, 130, 70, 85, m, 2); cerro(10, 230, 220, 60, 95, m, 5); r = np.random.default_rng(8)
    for i in range(420): x = r.uniform(-60, 60); y = r.uniform(40, 95); z = max(0, (y - 45) * .42) + abs(x) * .1; caja(x, y, z - 2, 2.4, 2.4, r.uniform(3.4, 6), mat([0x7a4632, 0x8a5a40, 0x6a4034, 0x84705e][i % 4], .9), r.random()); (i % 2 and caja(x + .2, y - 1.23, z + .6, .5, .05, .5, mat(0xffc070, .5, 7)))
    suelo(mat(0x26302a, .95, 0, 0, .3)); caja(0, 6, .01, 7, 90, .02, mat(0x26272a, .5, 0, 0, .7), .12); [caja(-1 + .02 * y, y, .035, .12, 2, .004, mat(0xb09a58, .7), .12) for y in range(-6, 40, 5)]; [caja(4.2 - .12 * y, y, .3, .08, 3.2, .34, mat(0x8a8c90, .4, 0, .9), .12) for y in range(-6, 40, 4)]; pieza('moto', 1.2, 2.6, 0, .25, faros=6); foco((1.3, 3.5, .9), (.3, 14, 0), 500, (1, .9, .75), 50); sol(-1.2, .16, 2.4, (1, .58, .32), 2); camara((2.6, -4.2, 1.35), (.2, 8, 2.3), 34, 7, 2.4)
def mar(c, z=-.1): m = mat(c, .12); n, l = m.node_tree.nodes, m.node_tree.links; t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = .55; t.inputs['Detail'].default_value = 6; g = n.new('ShaderNodeNewGeometry'); l.new(g.outputs['Position'], t.inputs['Vector']); u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .35; l.new(t.outputs[0], u.inputs['Height']); l.new(u.outputs[0], n['Principled BSDF'].inputs['Normal']); return suelo(m, 900, z)
@esc
def costa():
    cielo((.1, .2, .42), (1., .5, .24), .9); mar(0x14384a, -9); ro = mat(0x6a5444, .95, 0, 0, .35); cerro(-46, 60, 40, 70, 34, ro, 4); cerro(-70, 140, 60, 80, 50, ro, 6); caja(-12, 30, -9, 28, 120, 9, ro); caja(-1.5, 30, 0, 8, 120, .03, mat(0x2c2d30, .5, 0, 0, .6)); [caja(-1.6, y, .035, .12, 2.2, .004, mat(0xd8d0b8, .7)) for y in range(-6, 70, 5)]; caja(2.7, 30, 0, .3, 120, .62, mat(0xb8a88c, .9, 0, 0, 1.)); r = np.random.default_rng(2)
    for i in range(36): y = r.uniform(18, 95); x = -13 - r.uniform(0, 14); z = (-13 - x) * .75; caja(x, y, z - 3, 5, 5, r.uniform(6, 10), mat([0xd8c8a8, 0xc8a078, 0xe0d8c8, 0xb8785a][i % 4], .9), 0)
    pieza('super', -.2, 4.2, .02, .06); sol(3.6, .5, 1.2, (.6, .75, 1), 20); sol(.85, .17, 5, (1, .62, .34), 1); camara((-2.7, -3.9, 1.15), (.6, 7, 1.1), 32, 8, 2.4)
@esc
def ovalo():
    cielo((.02, .03, .07), (.12, .08, .08), 1, .004, (.8, .87, 1)); suelo(mat(0x24301f, .95, 0, 0, 1.)); m = mat(0x2a2b2e, .55, 0, 0, .5); caja(0, 40, -.8, 11, 140, .82, m, 0); o = caja(9, 40, .9, 12, 140, .3, m); o.rotation_euler = (0, -.32, 0); caja(14.8, 40, 2.9, .4, 140, 1.1, mat(0xc8c4bc, .7, 0, 0, 1.)); r = np.random.default_rng(1)
    for f in range(9): caja(18 + f * 1.2, 40, 3 + f * .8, 1.2, 130, .8, mat(0x5a5a5e, .9)); [bola(18 + f * 1.2, y + r.uniform(-.3, .3), 4.2 + f * .8, .3, mat([0x7a2a24, 0xb8a888, 0x2c4a60, 0x2a2a30, 0x8a7038][r.integers(5)], .9), (1, 1, 1.6)) for y in np.arange(6, 74, 1.7)]
    for y in range(8, 100, 18): cil(30, y, 0, .2, 17, NEGRO()); caja(29.6, y, 16, .3, 5, 2, mat(0xdfe8ff, .5, 22)); foco((29, y, 17), (2, y, 0), 14000, (.86, .92, 1), 80, .6)
    [pieza('stock', x, y, .03 if x < 4 else 1.2, 0) for x, y in ((.2, 4), (-2.6, 11), (1.2, 18), (-1.4, 27))]; pieza('stock', 2.9, 9.5, .03, 0); foco((-7, -4, 5), (.4, 5, .6), 900, (.9, .94, 1), 50, .5); camara((-3.4, -3.8, 1.2), (3, 11, 1.7), 30, 9, 2.4)
@esc
def boxes():
    cielo((.02, .022, .028), (.03, .03, .035)); suelo(mat(0x3c3e42, .18, 0, 0, .5)); caja(0, 5, 0, 14, .2, 3.8, mat(0x1c1f24, .5)); [caja(s * 5.2, 1, 0, .2, 9, 3.8, mat(0x24272d, .5)) for s in (-1, 1)]; caja(0, 4.86, 2.5, 9, .05, .5, mat(0x8a2a22, .5)); mt = mat(0x8a8c90, .3, 0, 1)
    for x in (-3.8, -2.6, 2.6, 3.8): caja(x, 4.5, 0, 1.05, .6, 1.1, mat(0x22252b, .35, 0, 0, 0, .4), 0, 0, .02); caja(x, 4.4, 1.1, .7, .05, .48, mat(0x0c1016, .1)); caja(x, 4.365, 1.14, .62, .01, .4, mat(0x4a86a8, .5, 1.3))
    [cil(-4.3, 1.4 + i * .75, .36, .36, .36, mat(0x141416, .75), rot=(0, 1.57, 0)) for i in range(3)]; pieza('formula', .1, 1.7, 0, math.pi - .3); [caja(x, 1.5, 3.6, .3, 5, .06, mat(0xe8eeff, .5, 13)) for x in (-2.6, 0, 2.6)]; persona(-2.5, 2.9, 2.2); persona(2.7, 3.2, -2.2); panel((-2.5, -3, 3.2), (0, 1.6, .5), 180, 1.6, (.85, .92, 1)); camara((-2.9, -3.6, 1.3), (.2, 2.2, .85), 30, 6, 2.)
@esc
def parrilla():
    cielo((.006, .008, .02), (.06, .03, .05), 1, .005, (.8, .85, 1)); suelo(mat(0x1a1b1f, .25, 0, 0, .7)); pieza('torres', 0, 120, 0, 0, luz=2.2); pieza('torres', -46, 40, 0, math.pi / 2, luz=2.); pieza('torres', 46, 40, 0, -math.pi / 2, luz=2.)
    for s in (-1, 1): caja(s * 7.6, 30, 0, .3, 100, 1., mat(0x9a968c, .7)); cil(s * 7, 21, 0, .16, 7, NEGRO())
    caja(0, 21, 6.2, 14.4, .5, 1.1, NEGRO()); [bola((i - 2) * .95, 20.65, 6.75, .3, mat(0xff1408, .4, 24)) for i in range(5)]; foco((0, 20, 6.7), (0, 6, 0), 1800, (1, .08, .04), 100)
    for i, (x, y) in enumerate(((-1.9, 3), (1.9, 6.4), (-1.9, 10), (1.9, 13.4), (-1.9, 17))): caja(x, y + 2.7, .004, 2.2, .14, .004, mat(0xc8c4b8, .8)); pieza('formula' if i % 2 == 0 else 'formula2', x, y, 0, 0); bola(x, y - 2.45, .5, .07, mat(0xff2010, .4, 30))
    [foco((s * 8, y, 9), (0, y - 1, 0), 2600, (.8, .88, 1), 80, .5) for s in (-1, 1) for y in (4, 16)]; camara((.6, -3.6, 1.1), (-.2, 10, 1.9), 30, 7.6, 2.4)
@esc
def choque():
    cielo((.004, .005, .01), (.02, .018, .022), 1, .018, (.85, .88, 1)); suelo(mat(0x18191b, .2, 0, 0, .7)); [caja(-4 + i * 2.05, 6 + (.5 * abs(i - 3) if i < 5 else 0), .35, 2, .07, .34, mat(0x8a8c90, .4, 0, .9), .1 * (i - 3)) for i in range(-1, 9) if i not in (2, 3)]; caja(.6, 6.6, .3, 1.8, .07, .34, mat(0x8a8c90, .4, 0, .9), .9, .3); r = np.random.default_rng(4)
    o = pieza('formula', .9, 4.6, .42, 2.2); o.rotation_euler = (.25, .55, 2.2); [caja(r.uniform(-4, 4), r.uniform(.5, 5), .01, r.uniform(.03, .28), r.uniform(.03, .2), .02, mat([0x8a5a24, 0x16161a, 0xb0b0b0][i % 3], .4), r.uniform(0, 3), r.uniform(-.4, .4)) for i in range(70)]; o = cil(-2.3, 2.4, .33, .33, .36, mat(0x121214, .7), rot=(.2, 1.45, .5)); [trazo([(-7 + s * .9, -6, .012), (-3 + s * .9, 0, .012), (.6 + s * .5, 4.2, .012)], .09, mat(0x070708, .9)) for s in (0, 1)]
    foco((9, 15, 2.2), (0, 3, .4), 9000, (.8, .88, 1), 60, .3); foco((-7.5, 9, .8), (1, 4, .5), 900, (1, .12, .05), 70); foco((-3, -5, 5), (.6, 4.6, .4), 240, (1, .8, .6), 50, 1); foco((6, 0, 4), (.8, 4.6, .6), 500, (.8, .88, 1), 60, .6); camara((-1.9, -3.2, .75), (.5, 4.8, .85), 32, 7.4, 2.)
@esc
def hospital():
    cielo((.02, .025, .03), (.02, .02, .025)); suelo(mat(0x7e8a86, .1, 0, 0, .3)); w = mat(0x9aa8a2, .7); [caja(s * 1.7, 8, 0, .15, 26, 2.9, w) for s in (-1, 1)]; [caja(s * 1.62, 8, .85, .06, 26, .12, mat(0x4e5e5a, .5)) for s in (-1, 1)]; caja(0, 8, 2.9, 3.6, 26, .1, w); caja(0, 20, 0, 3.6, .1, 3, w); caja(0, 19.9, 0, 1.7, .1, 2.2, mat(0x5a6a68, .5)); [caja(s * .42, 19.8, 1.2, .35, .06, .6, mat(0xdfeaf0, .5, 5)) for s in (-1, 1)]
    for i, y in enumerate((1, 5, 9, 13, 17)): caja(0, y, 2.86, .5, 1.3, .04, mat(0xe4f0ea, .5, 11 if i not in (1, 3) else .15))
    [caja(-1.6, y, 0, .08, 1.0, 2.1, mat(0x5a6a68, .5)) for y in (3.4, 8, 13)]; ng, mt = mat(0x16181c, .6), mat(0xa0a4a8, .25, 0, 1); x, y = .7, 3.6; [trazo([(x + s * .3, y + .3 * math.cos(a), .32 + .3 * math.sin(a)) for a in np.linspace(0, 6.283, 30)], .022, ng, True) for s in (-1, 1)]; [trazo([(x + s * .3, y + .27 * math.cos(a), .32 + .27 * math.sin(a)) for a in np.linspace(0, 6.283, 30)], .008, mt, True) for s in (-1, 1)]; [trazo([(x + s * .3, y, .32), (x + s * .3, y + .26 * math.cos(a), .32 + .26 * math.sin(a))], .003, mt, liso=False) for s in (-1, 1) for a in np.arange(0, 6.2, .52)]; caja(x, y - .05, .48, .5, .46, .05, ng, 0, 0, .02); caja(x, y + .2, .52, .5, .05, .46, ng, 0, -.12, .02); [trazo([(x + s * .27, y + .2, .3), (x + s * .27, y + .24, .98), (x + s * .27, y + .36, .99)], .014, mt) for s in (-1, 1)]; [trazo([(x + s * .27, y + .15, .72), (x + s * .27, y - .25, .72), (x + s * .25, y - .32, .3), (x + s * .2, y - .5, .12)], .013, mt) for s in (-1, 1)]; [cil(x + s * .24, y - .34, .08, .07, .03, ng, rot=(0, 1.57, 0)) for s in (-1, 1)]; [caja(x + s * .13, y - .52, .12, .16, .16, .02, ng, 0, .3) for s in (-1, 1)]
    camara((-.75, -.6, 1.2), (.25, 6, 1.05), 28, 4.3, 1.8)
@esc
def playa():
    cielo((.12, .22, .42), (1., .56, .34), 1.); mar(0x1c4a58, -.55); suelo_ = cerro(-6, 2, 26, 24, 1.3, mat(0xa88c62, .95, 0, 0, 1.6), 3); ve = mat(0x2c4a2a, .8); tr = mat(0x5a4838, .9, 0, 0, 2.)
    for x, y, h, k in ((-5.5, 7, 7, .5), (-8, 11, 8.5, -.3), (-3.6, 12, 6, .9)):
        P = [(x + k * (i / 6)**2 * 2, y, i / 6 * h) for i in range(7)]; trazo(P, .16, tr); px, py, pz = P[-1]
        for a in np.arange(0, 6.28, .48):
            v, f = [], []
            for i in range(12): t = i / 11; u = t * 2.9; z = pz + .75 * math.sin(t * 2.2) - 1.7 * t * t; an = .42 * math.sin(min(1, t * 1.6 + .08) * 3.0) * (.4 if i % 2 else 1) + .02; q = (-math.sin(a), math.cos(a)); c = (px + math.cos(a) * u, py + math.sin(a) * u); v += [(c[0] + q[0] * an, c[1] + q[1] * an, z - .18), (c[0], c[1], z), (c[0] - q[0] * an, c[1] - q[1] * an, z - .18)]; i and f.extend([(i * 3 - 3, i * 3 - 2, i * 3 + 1, i * 3), (i * 3 - 2, i * 3 - 1, i * 3 + 2, i * 3 + 1)])
            M = bpy.data.meshes.new('h'); M.from_pydata(v, [], f); o = bpy.data.objects.new('h', M); bpy.context.scene.collection.objects.link(o); pon(o, ve)
    pieza('compacto', -1.4, 4.6, .95, 2.5); bola(20, 150, 9, 5, mat(0xffc890, .5, 30)); sol(3.4, .5, 1.4, (.6, .75, 1), 20); sol(.13, .1, 4, (1, .6, .36), 1.5); camara((1.6, -4.4, 2.1), (-1.6, 7, 2.1), 30, 9.4, 2.8)
@esc
def negro():
    cielo((.002, .002, .003), (.002, .002, .003)); tablero(0); equis(.15, -.045, 1.8, .55, .03); r = np.random.default_rng(6); m = mat(0x6e7a70, .95, .05); [trazo([(x := r.uniform(-1.6, 1.8), -.04, z := r.uniform(1.1, 2.6)), (x + .12, -.04, z + r.uniform(-.1, .1)), (x + .25, -.04, z)], .006, m) for i in range(24)]; caja(.9, -.1, .93, .1, .05, .03, TIZA()); foco((-1.6, -2.4, 3.2), (.2, 0, 1.7), 150, (1, .82, .58), 38, .1); camara((-.9, -2.6, 1.65), (.15, 0, 1.75), 40, 2.8, 1.6)
@esc
def subasta():
    cielo((.002, .002, .004), (.004, .003, .006), 1, .03, (1, .95, .9)); suelo(mat(0x141216, .12)); cil(0, 6, 0, 3.6, .22, mat(0x24201c, .15, 0, 0, 0, 1), n=96); cil(0, 6, .1, 3.63, .03, mat(0xffc070, .5, 6), n=96); pieza('super', 0, 6, .22, 2.45, faros=2); caja(0, 11, 0, 22, .2, 7, mat(0x2a1216, .9, 0, 0, .6)); [foco((x, 3, 6.8), (x * .1, 6, .6), 9000, (1, .86, .66), 32, .1) for x in (-4, 0, 4)]; r = np.random.default_rng(7); [persona(x + r.uniform(-.2, .2), y + r.uniform(-.2, .2), r.uniform(-.3, .3)) for x, y in ((-2.7, .6), (-1.9, 1.1), (2.0, .4), (2.8, 1.2), (3.6, .7), (-3.7, 1.3))]; camara((.1, -3.6, 1.75), (0, 6, 1.0), 34, 9.4, 1.8)
if __name__ == '__main__':
    for n in sys.argv[5:] or E:
        if os.path.exists(f'{SAL}/{n}.png'): continue
        bpy.ops.wm.read_factory_settings(use_empty=True); MA.clear(); E[n](); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = MU; s.cycles.use_denoising = True; s.cycles.max_bounces = 5; s.cycles.volume_bounces = 0; s.cycles.volume_step_rate = 4; s.cycles.sample_clamp_indirect = 4; s.render.resolution_x = AN; s.render.resolution_y = AN * 3 // 4; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .4; s.render.filepath = f'{SAL}/{n}.png'; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('HILOS', '4')); bpy.ops.render.render(write_still=True); print('✓', n, flush=True)
