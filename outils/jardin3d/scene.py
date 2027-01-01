"""Rend chaque objet DANS son décor : même caméra, même soleil, son ombre, et l'herbe devant son pied.

    blender -b --factory-startup -P scene.py -- <decor> [--petit] [noms...]

Méthode : on rend la zone de l'objet avec lui (A) puis sans lui (B = le fond). L'image gardée est A là où
A diffère de B : posée sur le fond, elle redonne exactement la scène avec l'objet.
Sortie : decors/<decor>/scene/<nom>.png et decors/<decor>/scene.json (place de chaque image, en %).
"""
import json, math, os, random, sys
import bpy, numpy as np
from mathutils import Vector

ICI = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[sys.argv.index('--') + 1:]
decor, petit = args[0], '--petit' in args
seuls = [a for a in args[1:] if not a.startswith('--')]

g = {'__name__': 'bibliotheque', '__file__': os.path.join(ICI, 'g.py')}
sys.argv = [g['__file__']]
exec(compile(open(g['__file__'], encoding='utf-8').read(), g['__file__'], 'exec'), g)
g['touffe_herbe'] = lambda *a, **k: None  # l'herbe du décor suffit

W, H = (960, 540) if petit else (2560, 1440)
SORTIE = f"{g['OUT']}/jardin/decors/{decor}"
os.makedirs(SORTIE + '/scene', exist_ok=True)

# hauteur réelle de chaque objet, dans les unités du jardin (la clôture fait 0,8)
HAUT = {
    'coccinelle': .42, 'tortue': .55, 'panier-de-fraises': .62, 'champignons': .6, 'brouette': .8, 'banc': .95,
    'arrosoir-fleuri': .7, 'tournesols': 1.35, 'nichoir': 1.35, 'lanterne': .95, 'bain-oiseaux': .95,
    'fontaine': 1.35, 'parasol': 1.6, 'hamac': .9,
    'lapin': .75, 'mouton': .9, 'canetons': .6, 'balancoire': 1.5, 'nid-d-oeufs': .45, 'jardiniere': .7,
    'tulipes': .7, 'panier-pique-nique': .65, 'papillons': .9, 'petit-pont': .75, 'mare-aux-canards': .6,
    'cerisier-en-pot': 1.3, 'ruche': .9,
    'renard': .95, 'ecureuil': .75, 'hibou': .85, 'tonneau': .95, 'lanterne-citrouille': .65,
    'panier-de-noisettes': .55, 'brouette-de-courges': .85, 'epouvantail': 1.6, 'banc-d-automne': .95,
    'tas-de-feuilles': .6, 'champignons-rouges': .7, 'panier-de-pommes': .6, 'citrouilles': .7, 'herisson': .55,
    'ours-polaire': 1.2, 'ourson-polaire': .75, 'renne': 1.25, 'phoque': .6, 'igloo': 1.2, 'chocolat-chaud': .55,
    'petits-sapins': 1.35, 'sapin-decore': 1.7, 'cabane-oiseaux': 1.35, 'bonhomme-de-neige': 1.2,
    'lanterne-rouge': .85, 'cadeaux': .7, 'pingouin': .8, 'luge': .55,
    'panda': 1.05, 'grenouille': .5, 'grue': 1.25, 'carillon': 1.45, 'lanterne-de-papier': 1.3,
    'service-a-the': .55, 'chat-porte-bonheur': .85, 'cerisier-japonais': 1.9, 'bambous': 1.8, 'torii': 1.6,
    'lanterne-de-pierre': 1.1, 'ombrelle': 1.25, 'bonsai': .75, 'petit-pont-rouge': .75, 'bassin-koi': .6,
}
LARGE_MAX = 1.9
EN_L_AIR = {'papillon-bleu', 'abeille', 'cerf-volant', 'feuilles-qui-volent', 'flocons'}  # gardent leur image détourée
# les habitants et la rose ont leur place
FIXES = {'rose-blanche': (33, 73, .95), 'chats': (43.5, 72, .8), 'ver-de-terre': (25.5, 73, .75)}

CAM = Vector((0, -.4, 3.5))
TANGAGE = math.radians(11.5)
FOCALE = W * 36 / 36
AVANT = Vector((0, math.cos(TANGAGE), -math.sin(TANGAGE)))
HAUTV = Vector((0, math.sin(TANGAGE), math.cos(TANGAGE)))


def chemin(y): return .2 + 1.25 * math.sin((y - 7) * .34) + max(0, y - 14) * .09


def au_sol(px, py):
    """le point du sol vu à (px %, py %) de l'image"""
    d = AVANT + Vector((1, 0, 0)) * ((px / 100 - .5) * W / FOCALE) + HAUTV * ((.5 - py / 100) * H / FOCALE)
    t = 8.0
    for _ in range(40):
        p = CAM + d * t
        t += (p.z - g['ground_z'](p.x, p.y)) / -d.z
    return CAM + d * t


def ecran(p):
    v = p - CAM
    z = v.dot(AVANT)
    return W / 2 + v.x / z * FOCALE, H / 2 - v.dot(HAUTV) / z * FOCALE


# ---------------------------------------------------------------- le décor, exactement comme le fond
g['reset']()
random.seed(sum(map(ord, decor)))
g['build_fond'](decor)
PIERRES = [(5.2, 13.2, .9), (6.0, 12.6, .55), (4.6, 12.8, .38), (6.6, 14.5, .7), (-6.6, 18, .8), (3.6, 21, .6)]


def libre(x, y, r):
    """ni sur le chemin, ni sur une pierre, ni dans le tronc, l'arrosoir, le sable ou les bambous"""
    if abs(x - chemin(y)) < r + .55: return False
    if any(math.hypot(x - a, y - b) < s + r + .2 for a, b, s in PIERRES): return False
    if x - r < -3.0 and abs(y - 10.6) < 1.8: return False
    if decor == 'japonais':
        if ((x - 3.4) / (2.0 + r)) ** 2 + ((y - 10.6) / (1.5 + r)) ** 2 < 1: return False
        if x + r > 4.9 and y > 13: return False
    elif math.hypot(x - 4.8, y - 11.0) < r + .75: return False
    return y < 19.2


def obstacles():
    """ce qui, dans le fond, cacherait un objet placé derrière : (rectangle en %, profondeur)"""
    liste = [(x, y, s, s * 1.15) for x, y, s in PIERRES if x > 0]
    if decor != 'japonais': liste.append((5.05, 11.0, .8, .95))  # l'arrosoir
    rects = []
    for x, y, demi, h in liste:
        z = g['ground_z'](x, y)
        gx, by = ecran(Vector((x - demi, y - demi * .5, z)))
        dx, _ = ecran(Vector((x + demi, y - demi * .5, z)))
        _, hy = ecran(Vector((x, y, z + h)))
        rects.append(((gx / W * 100, hy / H * 100, dx / W * 100, by / H * 100), y))
    return rects


# les bassins sont plats : devant, dans une petite clairière, sinon l'herbe les avale
PLATS = {'bassin-koi': None, 'mare-aux-canards': (59.5, 51)}  # None : garde la place calculée


# ---------------------------------------------------------------- les modèles
def modele(nom, clin):
    """construit l'objet dans sa propre collection et mesure sa boîte"""
    g['CLIN'] = clin
    fn = g['RESIDENTS'].get(nom) or g['OBJETS'][decor][nom]
    random.seed(sum(map(ord, nom + decor)))
    c = g['proto'](lambda: fn(decor))
    sc = bpy.context.scene
    sc.collection.children.link(c)
    bpy.context.view_layer.update()
    noms = {o.name for o in c.objects}
    pts = []
    for i in bpy.context.evaluated_depsgraph_get().object_instances:
        source = i.parent if i.is_instance else i.object
        if source is not None and source.original.name in noms and i.object.type in ('MESH', 'CURVE'):
            pts += [i.matrix_world @ Vector(v) for v in i.object.bound_box]
    sc.collection.children.unlink(c)
    bas = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    haut = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return c, bas, haut


def mesures(bas, haut, nom):
    t = haut - bas
    s = min(HAUT.get(nom, .8) / t.z, LARGE_MAX / t.x)
    if nom in FIXES:
        px, py, metres = FIXES[nom]
        if nom == 'chats': s = 1.35 / t.x
        elif nom == 'ver-de-terre': s = .85 / t.x
        else: s = metres / t.z
    return s


# ---------------------------------------------------------------- les places
def rectangle(px, py, s, bas, haut):
    p = au_sol(px, py)
    d = (p - CAM).dot(AVANT)
    w = (haut.x - bas.x) * s / d * FOCALE / W * 100
    h = (haut.z - bas.z) * s / d * FOCALE / H * 100
    return (px - w / 2, py - h, px + w / 2, py), p


def recouvre(a, b):
    x = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    y = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    petit_ = min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1]))
    return x * y / petit_


def placer(tailles):
    """les grands au fond, les petits devant, chacun le plus loin possible des autres"""
    pris = [(22.5, 20, 31.5, 39.5)]  # le nid
    CACHE = obstacles()
    places = {}
    reserves = []  # les habitants et la rose : rien ne les chevauche
    for nom, (px, py, _) in FIXES.items():
        s, bas, haut = tailles[nom]
        r, _p = rectangle(px, py, s, bas, haut)
        pris.append(r)
        reserves.append((r[0] - .6, r[1] - .6, r[2] + .6, r[3] + .6))
        places[nom] = (px, py)
    autres = sorted((n for n in tailles if n not in FIXES), key=lambda n: -tailles[n][0] * (tailles[n][2].z - tailles[n][1].z))
    rang = {n: i / max(1, len(autres) - 1) for i, n in enumerate(autres)}
    for nom in autres:
        s, bas, haut = tailles[nom]
        rayon = (haut.x - bas.x) * s * .42
        voulu = 50 + 23 * rang[nom]
        meilleur = None
        for tolere in (.02, .1, .25, .5):
            for ix in range(46, 185):
                px = ix / 2
                for iy in range(96, 149, 2):
                    py = iy / 2
                    r, p = rectangle(px, py, s, bas, haut)
                    if r[0] < 22 or r[2] > 92 or not libre(p.x, p.y, rayon): continue
                    if any(recouvre(r, q) > tolere for q in pris): continue
                    if any(recouvre(r, q) > .03 for q, _y in CACHE): continue
                    if any(recouvre(r, q) > 0 for q in reserves): continue
                    ecart = min(math.hypot((px - (q[0] + q[2]) / 2), (py - q[3]) * 1.3) for q in pris)
                    note = min(ecart, 14) - abs(py - voulu) * .45
                    if meilleur is None or note > meilleur[0]: meilleur = (note, px, py, r)
            if meilleur: break
        if not meilleur:
            raise RuntimeError('pas de place pour ' + nom)
        _n, px, py, r = meilleur
        pris.append(r)
        places[nom] = (px, py)
    return places


# ---------------------------------------------------------------- le rendu
def lire(chemin_):
    im = bpy.data.images.load(chemin_)
    w, h = im.size
    a = np.empty(w * h * 4, np.float32)
    im.pixels.foreach_get(a)
    bpy.data.images.remove(im)
    return a.reshape(h, w, 4)[::-1].copy()


def ecrire(chemin_, a):
    h, w = a.shape[:2]
    im = bpy.data.images.new('s', w, h, alpha=True)
    im.pixels.foreach_set(np.ascontiguousarray(a[::-1], np.float32).ravel())
    im.filepath_raw = chemin_
    im.file_format = 'PNG'
    im.save()
    bpy.data.images.remove(im)


def flou(a, n):
    for _ in range(n):
        b = np.pad(a, 1, mode='edge')
        a = (b[:-2, 1:-1] + b[2:, 1:-1] + b[1:-1, :-2] + b[1:-1, 2:] + b[1:-1, 1:-1] * 2) / 6
    return a


def rendre(zone, fichier):
    x0, y0, x1, y1 = zone
    sc = bpy.context.scene
    sc.render.use_border = True
    sc.render.use_crop_to_border = True
    sc.render.border_min_x, sc.render.border_max_x = x0 / W, x1 / W
    sc.render.border_min_y, sc.render.border_max_y = 1 - y1 / H, 1 - y0 / H
    g['render'](fichier, W, H, 20 if petit else 48, False)
    return lire(fichier)


noms = [n for n in list(g['RESIDENTS']) + list(g['OBJETS'][decor]) if n not in EN_L_AIR and n != 'oisillon-nid']
noms = list(dict.fromkeys(noms))
modeles, tailles = {}, {}
for nom in noms:
    c, bas, haut = modele(nom, False)
    modeles[nom] = c
    tailles[nom] = (mesures(bas, haut, nom), bas, haut)
places = placer(tailles)
places.update({n: xy for n, xy in PLATS.items() if xy and n in places})
bpy.context.scene.render.use_persistent_data = True
tmp = os.path.join(SORTIE, 'scene', '_')
infos = {}
SOLEIL = Vector((.75, -.35, .62)).normalized()

for nom in noms:
    if seuls and nom not in seuls: continue
    px, py = places[nom]
    s, bas, haut = tailles[nom]
    p = au_sol(px, py)
    angle = -math.atan2(p.x, p.y - CAM.y)
    centre = Vector(((bas.x + haut.x) / 2 * s, (bas.y + haut.y) / 2 * s, bas.z * s))
    tourne = Vector((centre.x * math.cos(angle) - centre.y * math.sin(angle), centre.x * math.sin(angle) + centre.y * math.cos(angle), centre.z))
    base = Vector((p.x, p.y, g['ground_z'](p.x, p.y) - .02)) - tourne

    # la zone à rendre : l'objet et l'endroit où tombe son ombre
    pts = []
    for x in (bas.x, haut.x):
        for y in (bas.y, haut.y):
            for z in (bas.z, haut.z):
                v = Vector((x * s, y * s, z * s))
                v = base + Vector((v.x * math.cos(angle) - v.y * math.sin(angle), v.x * math.sin(angle) + v.y * math.cos(angle), v.z))
                pts.append(v)
                monte = max(0, v.z - g['ground_z'](v.x, v.y))
                pts.append(v - SOLEIL * (monte / SOLEIL.z))
    xs, ys = zip(*(ecran(v) for v in pts))
    marge = W // 160
    zone = (max(0, int(min(xs)) - marge), max(0, int(min(ys)) - marge), min(W, int(max(xs)) + marge), min(H, int(max(ys)) + marge))

    sans = rendre(zone, tmp + 'b.png')
    objet = g['inst'](modeles[nom], base, rz=angle, s=s)
    tondu = []
    if nom in PLATS:
        rx, ry = (haut.x - bas.x) * s / 2 + .15, (haut.y - bas.y) * s / 2 + .15
        for o in bpy.context.scene.collection.objects:
            dx, dy = o.location.x - p.x, o.location.y - p.y
            # un peu plus large devant, là où les brins cacheraient l'eau
            if o != objet and o.instance_type == 'COLLECTION' and (dx / rx) ** 2 + (dy / (ry + (.35 if dy < 0 else 0))) ** 2 < 1:
                o.hide_render = True
                tondu.append(o)
    avec = rendre(zone, tmp + 'a.png')
    ecart = flou(np.abs(avec[..., :3] - sans[..., :3]).max(axis=2), 1)
    alpha = np.clip((ecart - .022) / .05, 0, 1)
    alpha = np.maximum(alpha, flou((alpha > .9).astype(np.float32), 2))  # pas de trous dans l'objet
    bord = np.minimum.outer(np.minimum(np.arange(alpha.shape[0]), np.arange(alpha.shape[0])[::-1]),
                            np.minimum(np.arange(alpha.shape[1]), np.arange(alpha.shape[1])[::-1]))
    alpha *= np.clip(bord / (marge * .8), 0, 1)
    ys_, xs_ = np.where(alpha > .04)
    cy0, cy1, cx0, cx1 = ys_.min(), ys_.max() + 1, xs_.min(), xs_.max() + 1

    def garder(image, suffixe):
        image = image.copy()
        image[..., 3] = alpha
        image[alpha <= 0, :3] = 0
        ecrire(f'{SORTIE}/scene/{nom}{suffixe}.png', image[cy0:cy1, cx0:cx1])

    garder(avec, '')
    if nom in g['CLIGNENT']:
        bpy.data.objects.remove(objet)
        c, _b, _h = modele(nom, True)
        objet = g['inst'](c, base, rz=angle, s=s)
        garder(rendre(zone, tmp + 'a.png'), '.clin')
    bpy.data.objects.remove(objet)
    for o in tondu: o.hide_render = False
    infos[nom] = {'left': round((zone[0] + cx0) / W * 100, 3), 'top': round((zone[1] + cy0) / H * 100, 3),
                  'width': round((cx1 - cx0) / W * 100, 3), 'height': round((cy1 - cy0) / H * 100, 3), 'x': px, 'y': py}

for f in ('a.png', 'b.png'):
    if os.path.exists(tmp + f): os.remove(tmp + f)
if seuls and os.path.exists(SORTIE + '/scene.json'):
    infos = {**json.load(open(SORTIE + '/scene.json')), **infos}
json.dump(infos, open(SORTIE + '/scene.json', 'w'), indent=1)
print('PLACES', decor, len(infos))
