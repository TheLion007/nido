# Habitants plus détaillés : matières mouchetées, plumes, poils. Chargé après objets.py.
from mathutils import Matrix

CLIN = False  # vrai pour l'image « yeux fermés » (le clignement)

def V(h1, h2, scale=9, rough=.75, bump=.6, fin=60):
    """matière à deux teintes mêlées, avec un grain fin"""
    k = ('V', h1, h2, scale)
    if k in _mats: return _mats[k]
    m = bpy.data.materials.new('v' + h1); m.use_nodes = True
    nt = m.node_tree; p = nt.nodes['Principled BSDF']; p.inputs['Roughness'].default_value = rough
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    def bruit(s, detail):
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = s; n.inputs['Detail'].default_value = detail
        nt.links.new(geo.outputs['Position'], n.inputs['Vector']); return n
    a, b = bruit(scale, 5), bruit(fin, 2)
    rng = nt.nodes.new('ShaderNodeMapRange'); rng.inputs['From Min'].default_value = .38; rng.inputs['From Max'].default_value = .62
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    mix.inputs['A'].default_value = lin(h1); mix.inputs['B'].default_value = lin(h2)
    nt.links.new(a.outputs['Fac'], rng.inputs['Value']); nt.links.new(rng.outputs['Result'], mix.inputs['Factor'])
    nt.links.new(mix.outputs['Result'], p.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .03
    nt.links.new(b.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], p.inputs['Normal'])
    _mats[k] = m
    return m

def _surface(c, s, n, devant=False):
    """points et normales répartis sur un ellipsoïde"""
    for i in range(n):
        z = 1 - 2 * (i + .5) / n; r = math.sqrt(1 - z * z); a = i * 2.39996
        v = Vector((r * math.cos(a), r * math.sin(a), z))
        p = Vector((c[0] + v.x * s[0], c[1] + v.y * s[1], c[2] + v.z * s[2]))
        yield p, Vector((v.x / s[0], v.y / s[1], v.z / s[2])).normalized()

def _hors(p, zones):
    return all((p - Vector(q)).length > r for q, r in zones)

def poils(c, s, mat, n, long=.06, epais=.011, sauf=(), raie=None, mat2=None):
    def brin(m):
        k = ('poil', m.name, long)
        if k not in _cache:
            bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=False, segments=5, radius1=epais, radius2=0, depth=long)
            bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, long / 2))
            _cache[k] = mesh_from_bm(bm, 'poil', m)
        return _cache[k]
    for p, nm in _surface(c, s, n):
        if not _hors(p, sauf): continue
        flux = Vector((0, 0, -1)) - nm * (-nm.z)
        d = (nm * .45 + flux * .9 + Vector((random.uniform(-.2, .2), random.uniform(-.2, .2), random.uniform(-.2, .2)))).normalized()
        o = obj(brin(mat2 if raie and raie(p) else mat), p - nm * .006, (1, 1, random.uniform(.7, 1.3)))
        o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()

def plumes(c, s, mats, n, taille=.08, sauf=()):
    for p, nm in _surface(c, s, n):
        if not _hors(p, sauf) or nm.z > .93: continue
        bas = Vector((0, 0, -1)); x = (bas - nm * bas.dot(nm)).normalized()
        x = (x + nm * .22).normalized(); z = (nm - x * nm.dot(x)).normalized()
        rot = Matrix((x, z.cross(x), z)).transposed().to_euler()
        leafshape(tuple(p + nm * .006), taille * random.uniform(.8, 1.2), random.choice(mats), rot)

def yeux(x, y, z, dx=.13, r=.045):
    if CLIN:
        for s in (-1, 1):
            c = x + s * dx
            tube([(c - r, y - r * .6, z + .008), (c, y - r * .8, z - .022), (c + r, y - r * .6, z + .008)], r * .22, noir())
        return
    for s in (-1, 1):
        c = x + s * dx
        ball((c, y, z), r, noir())
        ball((c - r * .3, y - r * .85, z + r * .35), r * .3, M('FFFFFF', .15, emit=.7, bump=0))
        ball((c + r * .35, y - r * .9, z - r * .3), r * .13, M('FFFFFF', .15, emit=.7, bump=0))

def oisillon_nid(decor):
    brins = [V(a, b, 14, .9, .9) for a, b in (('8A5A2E', '6E451F'), ('A9743C', '7C5026'), ('5A3818', '80552C'), ('C49A5C', '8F6430'))]
    lump((0, 0, .16), (.62, .62, .2), brins[2], amp=.1)
    for i in range(420):
        z = random.uniform(.04, .47)
        R = .5 + .22 * math.sin(min(z / .46, 1) * 2.2) + random.uniform(-.08, .07)
        a0 = random.uniform(0, TAU); da = random.uniform(.5, 1.3); e = random.uniform(.007, .019)
        pts = [(R * math.cos(a0 + da * k / 2), R * math.sin(a0 + da * k / 2), z + random.uniform(-.07, .07)) for k in range(3)]
        tube(pts, [e, e, e * .5], random.choice(brins), res=6)
    for i in range(16):  # quelques feuilles et mousse dans le nid
        a = random.uniform(0, TAU); R = random.uniform(.5, .72)
        leafshape((R * math.cos(a), R * math.sin(a), random.uniform(.2, .48)), random.uniform(.07, .11), V('6F9A2E', '96BC4C', 20), (random.uniform(-.6, .6), random.uniform(-.6, .6), a))
    jaune = V('FFD23F', 'FFC21F', 7); clair = V('FFE57A', 'FFD649', 9); dore = V('F6B71C', 'FFCB2E', 9)
    corps, tete = ((0, .02, .58), (.42, .4, .4)), ((0, -.04, 1.04), (.36, .34, .34))
    ball(*corps, jaune); ball(*tete, jaune)
    visage = [((s * .135, -.37, 1.1), .1) for s in (-1, 1)] + [((0, -.4, .98), .12)]
    plumes(*corps, [jaune, jaune, clair], 330, .085)
    plumes(*tete, [jaune, jaune, clair], 300, .065, visage)
    for k, dx in enumerate((-.09, -.03, .03, .09)):
        tube([(dx * .4, -.02, 1.35), (dx, -.04, 1.47), (dx * 1.9, -.07, 1.52 - abs(dx) * .4)], [.032, .022, .004], jaune)
    for s in (-1, 1):
        ball((s * .39, 0, .66), (.1, .2, .22), jaune, rot=(0, s * -.35, 0))
        for i in range(7):  # plumes des ailes, en éventail
            leafshape((s * (.45 + i * .012), -.12 + i * .045, .62 - i * .03), .13, dore if i % 2 else jaune, (1.35, .0, -s * (.35 + i * .06) + (0 if s < 0 else math.pi)))
    for i in range(5):  # queue
        tube([((i - 2) * .04, .34, .55), ((i - 2) * .09, .55, .66 + random.random() * .05)], [.035, .006], dore)
    bec = V('F2932B', 'E8791C', 20, .45, .3)
    cyl((0, -.41, .995), .085, .15, bec, r2=.008, bev=.02, rot=(math.pi / 2, 0, 0))
    ball((0, -.37, .945), (.062, .065, .028), bec)
    for s in (-1, 1):
        ball((s * .028, -.43, 1.005), .01, M('A8541A', .6))
        for k in (-1, 0, 1):  # petites pattes au bord du nid
            tube([(s * .16, -.34, .35), (s * .16 + k * .045, -.48, .33)], [.026, .014], bec)
    yeux(0, -.35, 1.1, dx=.135, r=.052); joues(0, -.34, .985, dx=.23)
    if decor == 'hiver': echarpe(.8, .31)
    if decor == 'printemps':
        for i in range(5):
            a = i / 5 * TAU
            ball((.18 + .06 * math.cos(a), -.2, 1.36 + .06 * math.sin(a)), (.05, .03, .05), M('F7B7CB'))
        ball((.18, -.23, 1.36), .035, M('F4C430'))
    if decor == 'japonais': cyl((0, 0, 1.42), .34, .14, M('D9B877', .85, bump=.8), r2=.02, bev=.02)
    if decor == 'automne': leafshape((.14, -.14, 1.4), .2, M('D9662A'), (.4, -.4, .6))

def un_chat(cx, cy, col, rayure, flip=1, decor=None):
    creme = col == 'F6E3C2'
    m = V(col, 'EBCF9F' if creme else '7B889C', 6); clair = V('FFF6EA', 'F6E9D6', 14); r = V('D98E45' if creme else '4A5468', 'C47A34' if creme else '38404F', 12)
    hx, hy, hz = cx - .34 * flip, cy - .28, .38
    parts = [((cx, cy, .36), (.62, .5, .38), 1900), ((cx + .28 * flip, cy + .03, .42), (.42, .45, .38), 900), ((hx, hy, hz), (.34, .3, .28), 900)]
    face = [((hx + s * .125, hy - .3, hz + .05), .085) for s in (-1, 1)] + [((hx, hy - .33, hz - .08), .15)]
    def raie(p):  # rayures dans le poil : sur le dos et le front
        if p.y < hy and p.z < hz + .16: return False
        front = (p - Vector((hx, hy, hz))).length < .42 and p.z > hz + .15
        if front: return abs(math.sin((p.x - hx) * 30)) < .45 and abs(p.x - hx) < .16
        return p.z > cz_dos and math.sin((p.x - cx) * 19) > .45
    cz_dos = .56
    for c, s, n in parts:
        ball(c, s, m)
        poils(c, s, m, int(n * 1.5), .048, sauf=face, raie=raie, mat2=r)
    for s in (-1, 1):
        cyl((hx + s * .2, hy + .02, hz + .29), .12, .2, m, r2=.012, bev=.035, rot=(0, s * .38, 0))
        cyl((hx + s * .195, hy - .045, hz + .27), .065, .13, V('F4B3A6', 'E99B92', 20), r2=.008, bev=.015, rot=(0, s * .38, 0))
        tube([(hx + s * .25, hy + .02, hz + .37), (hx + s * .285, hy + .02, hz + .45)], [.012, .001], clair)
        ball((hx + s * .055, hy - .3, hz - .085), (.085, .07, .065), clair)
    ball((hx, hy - .27, hz - .13), (.1, .07, .06), clair)
    ball((hx, hy - .375, hz - .04), (.035, .025, .025), M('E58C86', .4, bump=.2))
    tube([(hx, hy - .375, hz - .06), (hx, hy - .37, hz - .095)], .006, noir())
    for s in (-1, 1):
        tube([(hx, hy - .37, hz - .095), (hx + s * .045, hy - .362, hz - .11)], .006, noir())
        for k in (-1, 0, 1):
            tube([(hx + s * .09, hy - .37, hz - .08 + k * .018), (hx + s * .23, hy - .37, hz - .075 + k * .045), (hx + s * .37, hy - .31, hz - .11 + k * .06)], [.0055, .004, .001], M('FFFFFF', .4, bump=0))
    yeux_fermes(hx, hy - .325, hz + .05, dx=.125)
    queue = [(cx + .62 * flip, cy + .05, .3), (cx + .6 * flip, cy - .38, .17), (cx + .2 * flip, cy - .55, .11), (cx - .14 * flip, cy - .56, .11)]
    tube(queue, [.13, .125, .11, .085], m)
    for i in range(3):
        for t in range(14):
            a, b = Vector(queue[i]), Vector(queue[i + 1]); q = a.lerp(b, (t + .5) / 14)
            poils(tuple(q), (.115, .115, .115), r if i == 2 and t > 8 else m, 45, .07)
    for s in (0, 1):
        px = hx + (.14 + s * .2) * flip
        ball((px, hy - .2, .1), (.11, .14, .085), clair)
        for k in (-1, 1): tube([(px + k * .035, hy - .34, .12), (px + k * .035, hy - .335, .06)], .005, r)
    if decor == 'hiver': echarpe(.22, .27, '3E6FA8' if flip < 0 else 'C9443A', hx + .04 * flip, hy + .06)

def chats(decor):
    un_chat(.55, .55, '8E9BAE', '6E7A8F', flip=-1, decor=decor)
    un_chat(-.3, -.15, 'F6E3C2', 'E3BE8C', flip=1, decor=decor)

def ver_de_terre(decor):
    terre = V('6B4426', '4A2E18', 8, .95, 1.0, 35); terre2 = V('805332', '5C3A20', 11, .95, 1.0)
    lump((0, 0, .03), (.62, .5, .17), terre, amp=.18, freq=3)
    for i in range(420):
        a = random.uniform(0, TAU); d = math.sqrt(random.uniform(.02, .6))
        lump((d * math.cos(a), d * math.sin(a) * .75, max(.02, .2 - d * .23) + random.uniform(-.02, .02)), random.uniform(.018, .065), random.choice([terre, terre2]), amp=.35, sub=2)
    for i in range(9):
        a = random.uniform(0, TAU); d = random.uniform(.35, .7)
        lump((d * math.cos(a), d * math.sin(a) * .75, .08), random.uniform(.035, .06), V('B8AD9C', '948A7C', 25), amp=.2, sub=2)
    for x, y in ((-.5, -.12), (.46, .05), (-.3, .34)):
        for i in range(7):
            a = random.uniform(-.7, .7); h = random.uniform(.16, .3)
            tube([(x, y, .05), (x + a * .08, y, h * .7), (x + a * .18, y, h)], [.016, .012, .002], V('6F9A2E', '8FB84A', 20))
    leafshape((.38, -.28, .12), .14, V('7FAE45', '5F8A2C', 18), (.4, -.2, .7))
    peau = V('F2A99A', 'E58F84', 10, .45, .45, 45); pli = V('E08F80', 'C97468', 14, .5)
    pts = [(0, .05, .05), (-.04, .02, .4), (0, -.02, .66), (.03, -.04, .86)]
    tube(pts, [.19, .19, .185, .19], peau, res=24)
    ball((.03, -.04, .9), (.215, .205, .215), peau)
    for i in range(13):  # anneaux
        z = .16 + i * .05; t = min(1, (z - .05) / .81)
        torus((-.04 * math.sin(t * 3.0) + .03 * t * t, .05 - .09 * t, z), .19, .006, pli)
    torus((-.035, .03, .42), .19, .028, V('EE9C90', 'F7B6A8', 12))
    ball((-.06, -.2, 1.02), (.045, .012, .03), M('FFD9CF', .25, bump=0))
    yeux(.03, -.24, .95, dx=.085, r=.038); joues(.03, -.22, .865, dx=.135, r=.042)
    tube([(-.035, -.25, .87), (.03, -.262, .832), (.095, -.25, .87)], .01, noir())
    if decor == 'hiver':
        ball((.03, -.03, 1.08), (.2, .19, .12), V('C9443A', 'A83028', 30)); ball((.03, -.03, 1.21), .07, V('FFFFFF', 'E8E8EE', 30))
        torus((.03, -.04, 1.05), .18, .035, V('FFFFFF', 'E8E8EE', 40)); echarpe(.72, .19, '3E8A6A', 0, -.02)

RESIDENTS = {'oisillon-nid': oisillon_nid, 'chats': chats, 'ver-de-terre': ver_de_terre}
