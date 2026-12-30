"""Punto de Fuga · taller/esculpir.py — esculpe una cabeza con matemáticas: volúmenes que se funden, surcos y pliegues.
Nada viene de un modelo ajeno. Unidades: centímetros. x a la izquierda de la persona, y hacia adelante, z arriba. Los ojos están en z = 0."""
import numpy as np
from skimage import measure
F = np.float32
BASE = dict(ancho=1., largo=1., craneo=1., menton=1., mentony=0., quijada=1., pomulo=1., cachete=0., hueco=0., nariz=1., narizl=1., narizy=0., puente=0., alas=1., punta=1., labio=1., boca=1.,
            ojo=1., ojosep=0., ojoinc=0., parpado=0., arco=0., oreja=1., cuello=1., edad=0., papada=0., bolsa=0., seed=1, hombro=1., busto=0.)
GESTO = dict(abre=0., sonrisa=0., cejas=0., ceno=0., ojos=1., tension=0., mirax=0., miraz=0., asim=0.)
def elip(P, c, r):
    x, y, z = [(P[i] - c[i]) for i in range(3)]
    k0 = np.sqrt((x / r[0])**2 + (y / r[1])**2 + (z / r[2])**2) + 1e-6
    k1 = np.sqrt((x / r[0]**2)**2 + (y / r[1]**2)**2 + (z / r[2]**2)**2) + 1e-6
    return k0 * (k0 - 1) / k1
def caps(P, a, b, ra, rb=None):
    rb = ra if rb is None else rb; a = np.array(a, F); b = np.array(b, F); d = b - a
    t = np.clip(sum((P[i] - a[i]) * d[i] for i in range(3)) / (d @ d), 0, 1)
    return np.sqrt(sum((P[i] - a[i] - d[i] * t)**2 for i in range(3))) - (ra + (rb - ra) * t)
def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def g(x, s): return np.exp(-(x / s)**2)
def paso(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def ojo_c(q): return np.array([3.2 * q['ancho']**.5 + q['ojosep'], 6.85, 0.], F)
def rendija(q, e, X, Z):
    """bordes del párpado: devuelve (arriba, abajo) en función de x"""
    c = ojo_c(q); w = 1.62 * q['ojo']; u = np.clip((X - c[0]) / w, -1.25, 1.25)
    inc = (q['ojoinc'] * .12 + .06) * (u * w)
    forma = np.clip(1 - np.abs(u)**2.3, 0, 1)**.72; fa = forma * (1 - .12 * u)
    ab = max(.04, e['ojos']); up = (.5 * ab * q['ojo'] - .15 * q['parpado']) * fa + inc
    lo = -(.4 * (.45 + .55 * min(ab, 1.1)) * q['ojo'] - .16 * max(0, e['sonrisa'])) * forma + inc
    caida = q['parpado'] * .12 * paso(.1, 1, u)
    return up - caida, lo, u
def cabeza(P, q, e, base=False):
    X, Y, Z = P; A = np.abs(X); S = (A, Y, Z); w = q['ancho']; L = q['largo']; ed = q['edad']; ab = e['abre']; so = e['sonrisa']
    baja = ab * 1.9; mz = -7.15 * L; mq = -10.0 * L * (1 + .05 * (q['menton'] - 1)) - baja * .95
    # cráneo y cara
    d = elip(S, (0, -1.3, 3.5), (7.25 * w * q['craneo']**.5, 9.3, 7.75 * q['craneo']))
    d = smin(d, elip(S, (0, 2.5, 3.0), (6.75 * w, 6.2, 5.9)), 2.2)
    d = smin(d, elip(S, (0, 3.2, -3.2), (5.85 * w, 5.2, 6.6 * L)), 2.6)
    jw = 4.75 * w * q['quijada']
    d = smin(d, caps(S, (jw, .6, -5.6 * L - baja * .25), (2.0 * q['menton'], 6.35 + q['mentony'], mq + .5), 1.3, 1.5), 2.4)
    d = smin(d, caps(S, (jw + .55, .2, -2.0), (jw, .7, -5.4 * L - baja * .25), 1.25, 1.35), 2.6)
    d = smin(d, elip(S, (0, 5.0, (mz + mq) / 2), (3.9 * w, 3.3, 3.5 * L + baja * .3)), 1.8)
    d = smin(d, elip(S, (.55 * q['menton'], 7.6 + q['mentony'], mq + .25), (1.6 * q['menton'], 1.4, 1.3)), 1.5)
    # arcos: cejas, pómulos
    lev = e['cejas'] * .45
    d = smin(d, caps(S, (1.4, 7.9 + .35 * q['arco'], 1.7 + lev - .3 * e['ceno']), (4.8 * w, 6.05 + .3 * q['arco'], 2.2 + lev), .95, .8), 1.0)
    d = smin(d, elip(S, (4.7 * w * q['pomulo']**.4, 4.8, -2.3 + .35 * so), (1.75, 1.95, 1.45)), 2.2) - .1 * (q['pomulo'] - 1)
    # mejilla: grasa o hueco; sube al sonreír
    ch = q['cachete'] + .4 * so
    d = smin(d, elip(S, (3.5 * w, 5.55, -4.6 * L + .75 * so), (2.1 + .3 * ch, 1.85 + .32 * ch, 2.4)), 2.2)
    d = d + (q['hueco'] * .42) * g(A - 4.7 * w, 1.3) * g(Z + 6.0 * L, 1.9) * paso(1, 4, Y)
    # hueco del ojo y lados de la nariz
    c = ojo_c(q); d = smax(d, -elip(S, (c[0] - .1, c[1] + 1.65, .1), (1.95, 1.35, 1.2)), .9)
    # nariz: caballete, punta, alas
    nz = -4.15 * L * q['narizl'] + q['narizy']; na = q['nariz']; ny = 10.35 + .75 * (na - 1) * 2
    d = smin(d, caps(S, (0, 7.75, 1.1), (0, ny - .85, nz + .8), .72 * (.8 + .2 * q['alas']), .78 * (.75 + .25 * q['punta'])), .75)
    if q['puente']: d = smin(d, elip(S, (0, 8.75 + .3 * q['puente'], -1.1), (.55, .75, 1.1)), .6)
    d = smin(d, elip(S, (0, ny, nz), (.88 * q['punta'], .95, .85 * q['punta'])), .7)
    al = q['alas'] + .1 * so
    d = smin(d, elip(S, (1.2 * al, 8.85, nz - .1), (.66 * al, 1.05, .74)), .62)
    d = smin(d, elip(S, (0, 9.2, nz - .55), (.42, 1.05, .42)), .35)
    d = smax(d, -elip(S, (.68 * al, 9.35, nz - .92), (.36 * al, .62, .42)), .22)
    # hocico y labios
    d = smin(d, elip(S, (0, 6.35, mz - baja * .3), (3.0 * w, 2.75, 2.6 + baja * .4)), 1.5)
    bw = 2.45 * q['boca'] * (1 + .2 * so - .1 * e['tension']); u = np.clip(A / bw, 0, 1.3); lab = q['labio']
    com = .55 * so * u**2 - .35 * max(0, -so) * u**2 + .18 * e['asim'] * np.sign(X) * u
    zl = mz + com; cae = 1 - .82 * np.clip(u, 0, 1)**2; ys = 8.72 - .62 * u**2 * bw**2 / 6 - .3 * so * u**2
    arr = 1 - np.clip(u, 0, 1)**2.2; hs = .62 * lab * (1 - .2 * so); hi = .78 * lab * (1 - .15 * so)
    zs = zl + hs * .55 + ab * .12; zi = zl - hi * .62 - baja * arr
    cu = .16 * (g(A - .55, .4) - .9 * g(A, .28))
    dl = np.sqrt(((Y - ys - .1 * lab) / (.72))**2 + ((Z - zs - cu) / (hs * cae + .12))**2) - 1
    d = smin(d, dl * np.minimum(.62, hs * cae + .12) + 1.1 * paso(.78, 1.2, A / bw), .62)
    di = np.sqrt(((Y - ys - .02 * lab + .1) / (.74))**2 + ((Z - zi) / (hi * cae + .12))**2) - 1
    d = smin(d, di * np.minimum(.62, hi * cae + .12) + 1.1 * paso(.78, 1.2, A / bw), .66)
    # la boca: línea o abertura
    z0 = zl - baja * arr * .5 + .02; ha = .035 + baja * arr * .42
    corte = np.maximum(np.abs(Z - z0) - ha, np.maximum(A - bw * .99, 5.2 - Y)); d = smax(d, -corte, .16)
    # surcos
    d = d + .1 * g(A, .34) * g(Z - (nz + mz) / 2 + .2, .75) * paso(7, 8.6, Y)
    d = d + .22 * g(Z - (mz - 1.95 * lab**.5 - baja * .95), .55) * g(A, 1.7) * paso(6.5, 8, Y)
    sx = 1.75 + (nz - Z) * (.42 + .1 * so); hondo = .05 + .16 * ed + .26 * max(0, so)
    d = d + hondo * g(A - sx, .3 + .06 * ed) * paso(mz - 1.2, mz + .5, Z) * paso(nz + .7, nz - .2, Z) * paso(4, 6, Y)
    if ed > .3: d = d + .14 * ed * g(A - (bw + .35 + (mz - Z) * .12), .28) * paso(mz - 2.4, mz - 1.2, Z) * paso(mz + .2, mz - .4, Z) * paso(4, 6, Y)
    if q['papada']: d = smin(d, elip(S, (0, 4.0, mq - .1), (3.6 * w, 3.3, 1.5 * q['papada'])), 1.6)
    # orejas
    o = q['oreja']; ex = 7.05 * w; E_ = (A - ex - .32 * (-(Y + .9)) * .55, Y + 1.0, Z + 1.6)
    ore = elip((E_[0], E_[1] + .18 * E_[2], E_[2] - .3), (0, 0, 0), (.42, 1.7 * o, 2.95 * o)); rr = np.sqrt((E_[1] / 1.25 / o)**2 + ((E_[2] - .55) / 2.2 / o)**2)
    ore = ore + .34 * g(rr - .72, .16) - .1 * g(rr - .42, .14) + .3 * g(rr, .3)
    d = smin(d, ore, .35)
    if base: return d
    # cuello y músculos
    cu_ = q['cuello']; d = smin(d, caps(S, (0, -1.9, -5), (0, -3.4, -19), 5.0 * cu_, 5.6 * cu_), 2.2)
    d = smin(d, caps(S, (5.5, -3.0, -3.6), (1.3, 1.9 if q.get('ropa') != 'piloto' else -.4, -17.6), 1.1, .85), 1.6)
    if q.get('nuez'): d = smin(d, elip(S, (0, 3.1, -13.2), (.8, 1.0, 1.1)), .9)
    # hombros
    h = q['hombro']; tr = smin(caps(S, (2.5, -4.6, -13.5), (15.5 * h, -4.2, -20.8), 3.0, 3.6), caps(S, (15.5 * h, -3.8, -21.6), (17.5 * h, -3.2, -36), 4.6, 4.2), 2.5)
    t = smin(tr, elip(S, (0, -1.4, -32), (15.0 * h, 8.6, 13.5)), 3.5); t = t if q.get('ropa') != 'blazer' else smin(t, caps(S, (1.2, 1.5, -18.9), (5.2, .4, -18.2), .7, .6), 2.8)
    if q['busto']: t = smin(t, elip(S, (6.2, 4.6, -34), (5.6, 5.2 * q['busto'], 6.0)), 2.5)
    d = smin(d, t, 2.4)
    # párpados: un casco fino sobre el ojo y su rendija
    up, lo, uu = rendija(q, e, A, Z); r = np.sqrt((A - c[0])**2 + (Y - c[1])**2 + (Z - c[2])**2)
    d = smin(d, r - 1.4 * q['ojo']**.4, .6)
    zu = Z - up; d = d + (.13 + .05 * ed) * g(zu - .42 + .2 * q['parpado'], .13) * paso(1.2, .75, np.abs(uu)) * paso(5, 6.5, Y)
    d = d + (.05 + .13 * q['bolsa'] + .05 * ed) * g(Z - lo + .78, .17) * paso(1.25, .5, np.abs(uu)) * paso(5, 6.5, Y) - .12 * q['bolsa'] * g(Z - lo + .45, .22) * paso(1.1, .5, np.abs(uu)) * paso(5, 6.5, Y)
    ap = np.maximum(np.maximum((Z - up) * .85, (lo - Z) * .85), (np.abs(uu) - 1) * 1.4); ap = np.maximum(ap, 6.9 - Y); d = smax(d, -ap, .07)
    d = smax(d, -(r - 1.235), .02)
    # arrugas
    if ed > .05 or e['cejas'] > .3:
        k = .055 * ed + .05 * max(0, e['cejas'] - .2)
        for i, z in enumerate((4.1, 5.05, 6.0)): d = d + k * g(Z - z - .13 * np.sin(A * 1.1 + i) - .02 * A * A, .13) * paso(4.6, 2.5, A) * paso(4, 6, Y)
        for s in (-.32, 0, .32): d = d + .055 * ed * g(Z - .1 - s * (A - 3.6) - .1 * s, .08) * paso(4.95, 5.3, A) * paso(6.6, 5.9, A) * paso(1, 3, Y)
    en = max(e['ceno'], .35 * ed)
    d = d + .15 * en * g(A - .55 - .05 * (Z - 1.6), .13) * g(Z - 1.7, .8) * paso(6, 7.5, Y)
    return d
def malla(q, e, res=.12, caja=((-9.6, 9.6), (-11.6, 12.4), (-13.0, 13.4)), f=cabeza):
    ej = [np.arange(a, b + res, res, dtype=F) for a, b in caja]; n = len(ej[0]); vol = np.empty([len(k) for k in ej], F)
    for i in range(0, n, 24):   # por tajadas: cuida la memoria
        P = np.meshgrid(ej[0][i:i + 24], ej[1], ej[2], indexing='ij'); vol[i:i + 24] = f(P, q, e)
    v, c, nn, _ = measure.marching_cubes(vol, 0, spacing=(res,) * 3); return v + np.array([k[0] for k in caja], F), c[:, ::-1]

def cuerpo(P, q, e):
    """la ropa: el busto, un poco más ancho, cortado en el cuello según la prenda"""
    X, Y, Z = P; A = np.abs(X); S = (A, Y, Z); h = q['hombro']; r = q.get('ropa', 'camisa'); g_ = q.get('grueso', .5)
    d = smin(caps(S, (2.5, -4.6, -14.0), (15.5 * h, -4.2, -21.0), 3.1, 3.8), caps(S, (15.5 * h, -3.8, -21.8), (18.0 * h, -2.6, -40), 4.8, 4.6), 2.5)
    d = smin(d, elip(S, (0, -1.4, -33), (15.2 * h, 8.8, 14.5)), 3.5)
    if q['busto']: d = smin(d, elip(S, (6.4, 4.8, -34), (5.8, 5.4 * q['busto'], 6.2)), 2.8)
    d = smin(d, caps(S, (0, -2.6, -11), (0, -3.6, -19), 5.7 * q['cuello'], 6.2 * q['cuello']), 1.6) - g_
    d = d + .16 * np.sin(A * .9 + Z * .55 + 1.3 * np.sin(Z * .35)) * paso(-20, -28, Z) + .1 * np.sin(A * 1.7 - Z * 1.1) * paso(-16, -24, Z)
    a = np.arctan2(A, Y + 2.6)                       # 0 al frente, pi en la nuca
    if r in ('camisa', 'blazer', 'escote', 'flores'):
        v, hondo, alto = dict(camisa=(.42, -21.5, -13.4), blazer=(.5, -30.5, -14.4), escote=(.62, -23.5, -15.2), flores=(.5, -22.5, -13.8))[r]
        borde = np.minimum(hondo + A / v, alto + .35 * (a - 1.6)); d = smax(d, Z - borde, .12)
        # cuello doblado: una capa que cae desde el borde, con punta
        caida = np.interp(a, [0, .45, 1.0, 3.2], [3.4, 3.6, 2.7, 3.1]) if r != 'blazer' else np.interp(a, [0, .5, 1.1, 3.2], [5.2, 4.6, 3.2, 3.0])
        if r != 'escote': capa = np.maximum(np.maximum(d - .62, borde - caida - Z), .12 - d); d = smin(d, smax(capa, Z - borde - .12, .15), .1)
    elif r == 'camiseta':
        borde = -17.6 + 2.6 * (1 - np.cos(a)) * .75; d = smax(d, Z - borde, .15); d = smin(d, np.maximum(d - .16, borde - .95 - Z), .06)
    elif r == 'capucha':
        borde = -17.2 + 3.4 * (1 - np.cos(a)) * .5; d = smax(d, Z - borde, .3); R = np.sqrt(X * X / 1.2 + (Y + 2.2)**2); gr = np.interp(a, [0, .9, 2.2, 3.2], [.75, 1.15, 1.9, 2.4])
        c = np.sqrt(((R - 7.2 - .35 * gr) / 1.5)**2 + ((Z - borde + .5 - .3 * gr) / 1.25)**2) - gr * .92; d = smin(d, c + .1 * np.sin(a * 11 + Z), .9); d = smax(d, 5.7 - R - .3 * np.maximum(0, borde - Z), .3)
        for s_ in (-1, 1): d = np.minimum(d, caps(P, (s_ * 1.9, 6.6, -18.8), (s_ * 2.3, 8.4, -28), .2))
    elif r == 'piloto':
        borde = -14.2 + .5 * a; d = smax(d, Z - borde, .3); R = np.sqrt(X * X + (Y + 2.3)**2); d = smin(d, np.maximum(np.abs(R - 6.05 * q['cuello']) - .32, np.abs(Z - borde - .3) - 1.5), .4)
        d = np.minimum(d, np.maximum(np.abs(X) - .28, np.maximum(d - .16, -Y))); d = d + .14 * g(A - 10.5 * h, .4) * paso(-18, -20, Z)
    elif r == 'overol':
        d = np.minimum(d, np.maximum(np.maximum(np.abs(A - 7.4 + .1 * (Z + 30)) - 1.6, d - .45), Z + 14)); d = np.minimum(d, np.maximum(np.maximum(A - 8.6, np.abs(Z + 34) - 8.5), d - .5)); d = smax(d, 5.2 - np.sqrt(X * X + (Y + 2.5)**2), .2)
        borde = -17.4 + 2.6 * (1 - np.cos(a)) * .7; d = smax(d, Z - borde, .15)
    return d
def bola(P, c, r): return np.sqrt(sum((P[i] - c[i])**2 for i in range(3))) - r
def tocado(P, q, e):
    """lo que va sobre la cabeza"""
    X, Y, Z = P; A = np.abs(X); d0 = cabeza(P, q, e, True); t = q['tocado']
    if t == 'panuelo':
        d = d0 - .55 - .1 * np.sin(Z * 2.2 + Y * .9 + .4 * X); lim = 5.0 - .33 * (Y - 6) * .0 - .62 * (8 - Y) * .9; d = smax(d, lim - Z, .18)
        nudo = smin(elip(P, (0, -10.4, -2.0), (1.5, 1.4, 1.2)), smin(caps(P, (-.8, -10.6, -2.4), (-3.2, -11.6, -8), .9, .35), caps(P, (.8, -10.6, -2.4), (2.4, -12, -9), .9, .3), .3), .5); return smin(d, nudo, .5)
    if t == 'gorra':
        d = smax(d0 - .75, 3.6 - .06 * (Y + 2) - Z, .2); d = d - .06 * g(np.abs(np.sin(np.arctan2(X, Y + 1.3) * 3)) , .06)
        vis = np.maximum(np.abs(Z - (4.35 - .045 * A * A - .1 * (Y - 8))) - .2, np.sqrt((X / 6.6)**2 + ((Y - 6.2) / 9.2)**2) * 6 - 6); vis = np.maximum(vis, 5.2 - Y); return smin(d, vis, .25)
    if t == 'audifonos':
        ar = np.sqrt((np.sqrt(X * X * 1.12 + (Z + .8)**2 * .53) - 9.0)**2 + (Y + 1.2)**2 * .25) - .5; ar = np.maximum(ar, -Z); co = elip((A, Y, Z), (8.6, -.8, -1.3), (1.5, 3.1, 3.7)); d = np.minimum(ar, co)
        return np.minimum(d, np.minimum(caps(P, (8.4, 1.2, -3.5), (6.6, 9.2, -8.2), .16), elip(P, (4.6, 10.6, -8.1), (1.5, .55, .55))))
