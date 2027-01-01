PAL = {
 'ete': dict(sky=('9FCBE8', 'FFE9BE'), sun='FFDDA8', ground='6E9433', grass=['7FA838', '96B944', '5F8A2C'],
             leaf=['6F9A2E', '8DB53C', 'A9C64A'], trunk='8A5A33', stone='D9BE92',
             flowers=[('FFF6E6', 'F2B02C'), ('F7A33B', 'C86A1E'), ('F59BB0', 'F6C343'), ('FFE06A', 'D9901F')],
             tulips=['F58A2E', 'F06C7E'], spikes=['9B7FD1', 'B48AD8'], hill=['86A84A', '9BB95A']),
 'printemps': dict(sky=('A9D4F0', 'FFF0DC'), sun='FFE8C4', ground='7BA846', grass=['93C255', 'AAD06A', '74A544'],
             leaf=['A6CF6A', 'BBDB7E', '8FBF58'], trunk='93653F', stone='E2CDA8',
             flowers=[('FFFFFF', 'F4C430'), ('F7B7CB', 'F6C343'), ('C9B2EE', 'FFD75E'), ('FFF08A', 'E8A525')],
             tulips=['F4698A', 'E5484D', 'FFD23F', 'B57BE0'], spikes=['8FA7E8', 'B9A1E6'], hill=['A3C968', 'BBD97E']),
 'automne': dict(sky=('B9C9D6', 'FFDDA6'), sun='FFC888', ground='8C7B30', grass=['A39236', 'BE9E3E', '7E7C30'],
             leaf=['E0782A', 'C9492A', 'EBA832'], trunk='754A2C', stone='C9A87E',
             flowers=[('E9822F', '7A3E17'), ('C9443A', 'F0B23C'), ('F1C04A', '8A4E1B')],
             tulips=['C25A2C'], spikes=['A8639A', 'C07A3E'], hill=['B98A36', 'C9702F']),
 'hiver': dict(sky=('8FA9CE', 'F6DCD3'), sun='FFD9B8', ground='C7D4E8', grass=['C9D8E8', 'F2F6FC', 'A9BFB2'],
             leaf=['3F6B55', '517E63', '2F5747'], trunk='75523D', stone='9DA9BA',
             flowers=[('FFFFFF', 'BFD4EE'), ('C9443A', 'F0D9A0')],
             tulips=['C9443A'], spikes=['A9B8D8'], hill=['E3ECF7', 'CFDDEE']),
 'japonais': dict(sky=('A7C6DE', 'FFE3CF'), sun='FFD7B0', ground='69873A', grass=['7E9E42', '94B052', '5C7D36'],
             leaf=['F3A9C0', 'F8C6D5', 'E98CAA'], trunk='6B463A', stone='B9B4A8',
             flowers=[('FFFFFF', 'F0B23C'), ('F6B3C6', 'E8A525'), ('A98BD6', 'FFE08A')],
             tulips=['E5737F'], spikes=['8F7BC4'], hill=['7F9C52', '97AE66']),
}

def ground_z(x, y):
    z = .10 * noise.noise(Vector((x * .22, y * .22, 0)))
    if y > 20: z += (y - 20) * .045
    return z

def build_fond(decor):
    P = PAL[decor]
    hiver, jap, aut = decor == 'hiver', decor == 'japonais', decor == 'automne'
    lights(P['sky'][0], P['sky'][1], P['sun'], sun=2.7 if hiver else 3.5, amb=.6 if hiver else .8)

    # sol
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=200, y_segments=200, size=1)
    for v in bm.verts:
        x, y = v.co.x * 30, 19 + v.co.y * 19
        v.co = Vector((x, y, ground_z(x, y) - .02))
    obj(mesh_from_bm(bm, 'sol', M(P['ground'], .9)), (0, 0, 0))

    def path_x(y): return .2 + 1.25 * math.sin((y - 7) * .34) + max(0, y - 14) * .09
    def on_path(x, y, m=.5): return abs(x - path_x(y)) < m
    def pos(x0, x1, y0, y1):
        while True:
            x, y = random.uniform(x0, x1), random.uniform(y0, y1)
            if jap and ((x - 3.4) / 2.0) ** 2 + ((y - 10.6) / 1.5) ** 2 < 1: continue
            if not on_path(x, y, .55): return (x, y, ground_z(x, y))

    # chemin de pierres
    pierres = [pebble(M(P['stone'], .85, bump=.6), s) for s in (1.0, .85, 1.15)]
    y = 6.6
    while y < 24:
        inst(random.choice(pierres), (path_x(y) + random.uniform(-.12, .12), y, ground_z(path_x(y), y) + .02),
             rz=random.uniform(-.5, .5), s=random.uniform(.85, 1.1))
        y += .74

    # herbe et trefles
    tufts = [tuft(M(c)) for c in P['grass']]
    if not hiver:
        tr = [clover(M(c)) for c in P['grass']]
        for i in range(7000):
            x, yy, z = pos(-13, 13, 5.5, 25)
            inst(random.choice(tufts), (x, yy, z), s=random.uniform(.65, 1.15), tilt=.2)
        for i in range(2600):
            x, yy, z = pos(-11, 11, 5.5, 20)
            inst(random.choice(tr), (x, yy, z), s=random.uniform(.8, 1.3))
    else:
        sec = tuft(M('A9A079'), n=7, h=.22)
        neige = M('DFE8F6', .55, bump=.5)
        for i in range(260):
            x, yy, z = pos(-12, 12, 6, 24)
            inst(sec, (x, yy, z), s=random.uniform(.6, 1.0), tilt=.25)
        for i in range(130):
            x, yy, z = pos(-12, 12, 6, 24)
            lump((x, yy, z - .03), (random.uniform(.25, .7), random.uniform(.2, .5), random.uniform(.06, .14)), neige, sub=3)

    # fleurs : en massifs sur les cotes, centre degage
    fleurs = [daisy(M(a), M(b), M(P['grass'][2])) for a, b in P['flowers']]
    tul = [tulip(M(c), M(P['grass'][2])) for c in P['tulips']]
    spk = [spike(M(c), M(P['grass'][2])) for c in P['spikes']]
    dens = {'ete': 1.0, 'printemps': 1.35, 'automne': .6, 'hiver': .08, 'japonais': .35}[decor]
    def massif(cx, cy, n, r, protos, s=(.8, 1.2)):
        for i in range(int(n * dens)):
            x, yy = random.gauss(cx, r), random.gauss(cy, r)
            if on_path(x, yy, .6) or (jap and ((x - 3.4) / 2.0) ** 2 + ((yy - 10.6) / 1.5) ** 2 < 1): continue
            inst(random.choice(protos), (x, yy, ground_z(x, yy)), s=random.uniform(*s), tilt=.12)
    for side in (-1, 1):
        for cy, cx, r in ((7.6, 3.6, .55), (10, 4.6, .7), (13.5, 5.6, 1.0), (18, 6.4, 1.6), (22, 4.5, 1.8)):
            massif(side * cx, cy, 55, r, fleurs)
            massif(side * (cx + .5), cy + .5, 13, r, spk)
            massif(side * (cx - .2), cy + .3, 6, r * .8, tul)
    massif(-1.8, 17, 30, 1.2, fleurs); massif(2.8, 19, 30, 1.4, fleurs)
    for i in range(int(330 * dens)):  # fleurettes eparses
        x, yy, z = pos(-9, 9, 6.5, 22)
        inst(random.choice(fleurs), (x, yy, z), s=random.uniform(.4, .6))

    if aut:
        mortes = [proto(lambda c=c: leafshape((0, 0, 0), .11, M(c), (0, 0, 0))) for c in P['leaf']]
        for i in range(1100):
            x, yy = random.uniform(-10, 10), random.uniform(5.5, 22)
            inst(random.choice(mortes), (x, yy, ground_z(x, yy) + random.uniform(.03, .12)), tilt=.5, s=random.uniform(.7, 1.2))

    # rochers a droite
    pierre = M(P['stone'], .9, bump=.7)
    mousse = M('F4F8FF', .55) if hiver else M(P['grass'][0])
    for x, yy, s in ((5.2, 13.2, .9), (6.0, 12.6, .55), (4.6, 12.8, .38), (6.6, 14.5, .7), (-6.6, 18, .8), (3.6, 21, .6)):
        lump((x, yy, ground_z(x, yy) + s * .25), (s, s * .8, s * .65), pierre, amp=.22)
        lump((x - .1, yy, ground_z(x, yy) + s * .78), (s * .6, s * .5, s * .2), mousse, amp=.25, sub=3)

    # arrosoir ou objet du fond
    if jap:
        sable = M('E8DCC0', .95, bump=.8)
        lump((3.4, 10.6, -.02), (1.9, 1.3, .06), sable, amp=.12)
        for k in range(1, 6):
            torus((3.7, 10.7, .05), .17 * k, .016, sable, sz=1)
        lump((3.7, 10.7, .17), (.26, .2, .22), pierre, amp=.2)
        bambou = M('8FB04A', .5); noeud = M('6E8C36'); fl = leafpad(M('7FA83C'), n=9, r=.3, ls=.17)
        for i in range(22):
            x = random.uniform(5.2, 9.5); yy = random.uniform(14, 19); h = random.uniform(3.2, 5)
            tube([(x, yy, 0), (x + random.uniform(-.15, .15), yy, h)], .075, bambou)
            for k in range(1, int(h / .6)):
                torus((x, yy, k * .6), .078, .015, noeud)
            for k in range(3):
                inst(fl, (x + random.uniform(-.3, .3), yy - .1, h - k * .55), s=random.uniform(.8, 1.2))
    else:
        cx, cy = 4.5, 11.0; z = ground_z(cx, cy)
        v = M('8FA878', .55)
        cyl((cx, cy, z + .32), .3, .55, v, r2=.26, bev=.08)
        tube([(cx + .24, cy, z + .25), (cx + .55, cy, z + .5), (cx + .76, cy, z + .72)], [.07, .055, .045], v)
        cyl((cx + .8, cy, z + .76), .1, .07, v, rot=(0, .8, 0))
        torus((cx - .05, cy, z + .62), .22, .035, v, rot=(math.pi / 2, 0, 0))
        torus((cx, cy, z + .58), .28, .03, v)
        if hiver: lump((cx, cy, z + .63), (.26, .26, .1), M('F4F8FF', .55), sub=3)

    # le grand arbre a gauche
    bois = M(P['trunk'], .85, bump=.9)
    T = 10.6
    tube([(-4.9, T, -.2), (-4.55, T, .9), (-4.2, T, 1.9), (-4.35, T + .1, 3.1), (-4.9, T + .2, 4.4)],
         [.82, .58, .5, .4, .26], bois, res=24)
    for dx, dy, ex, ey in ((-1.2, -.7, .3, .0), (.9, -.8, -.2, 0), (-.7, .8, 0, 0), (1.0, .5, 0, 0)):
        tube([(-4.75, T, .55), (-4.75 + dx * .7, T + dy * .6, .14), (-4.75 + dx * 1.35, T + dy, -.08)], [.3, .16, .05], bois)
    # ecorce torsadee
    for k in range(9):
        a = -math.pi + k * .36
        pts = [(-4.9 + .76 * math.cos(a), T + .76 * math.sin(a), .1),
               (-4.55 + .55 * math.cos(a + .35), T + .55 * math.sin(a + .35), .95),
               (-4.2 + .48 * math.cos(a + .7), T + .48 * math.sin(a + .7), 1.9),
               (-4.36 + .38 * math.cos(a + 1.0), T + .38 * math.sin(a + 1.0), 3.0)]
        tube(pts, [.1, .085, .07, .045], bois)
    # branche maitresse qui forme la fourche (vide, pour le nid) puis traverse le haut
    tube([(-4.25, T, 1.35), (-3.5, T - .25, 1.62), (-2.75, T - .35, 1.78), (-2.0, T - .3, 2.25)], [.34, .24, .19, .12], bois)
    tube([(-4.3, T, 2.6), (-3.1, T - .1, 3.25), (-1.3, T, 3.55), (.6, T + .1, 3.62), (2.4, T + .3, 3.42)],
         [.32, .22, .17, .11, .05], bois, res=20)
    for br in ([(-3.0, T - .1, 3.25), (-2.5, T + .2, 4.0), (-1.7, T + .3, 4.5)],
               [(-.6, T, 3.57), (0, T - .2, 4.0), (.9, T - .1, 4.3)],
               [(1.4, T + .2, 3.55), (2.3, T - .1, 3.15), (3.0, T, 2.95)],
               [(-4.6, T, 3.7), (-5.5, T - .2, 4.0), (-6.4, T, 4.1)],
               [(-2.0, T - .3, 2.25), (-1.55, T - .4, 2.62), (-1.2, T - .4, 2.72)]):
        tube(br, [.13, .08, .035], bois)

    # feuillage en haut : toujours au-dessus de la fourche
    if hiver:
        sn = snowpad(M('F4F8FF', .55, bump=.5))
        for x, z in ((-3.1, 3.5), (-1.3, 3.76), (.6, 3.8), (2.4, 3.55), (-2.4, 2.12), (-3.5, 1.9), (-1.7, 4.62),
                     (.9, 4.4), (3.0, 3.05), (-5.5, 4.15), (-6.4, 4.22), (-1.2, 2.82), (-4.9, 4.55)):
            inst(sn, (x, T - .15, z), rz=random.uniform(-.3, .3), s=random.uniform(.8, 1.1))
        for i in range(70):
            x = random.uniform(-7, 3.5)
            a = (x, T + random.uniform(-.3, .6), random.uniform(3.4, 4.7))
            tube([a, (a[0] + random.uniform(-.45, .45), a[1], a[2] + random.uniform(.1, .55))], [.028, .01], bois)
    else:
        if decor in ('printemps', 'japonais'):
            cols = P['leaf'] if jap else ['F9C9D8', 'FFFFFF', 'F6AFC4']
            pads = [blossom(M(c), M('F2B53C')) for c in cols] + ([] if jap else [leafpad(M(P['leaf'][0]))])
        else:
            pads = [leafpad(M(c)) for c in P['leaf']]
        for cx, cz, rx, rz, n in ((-5.6, 4.5, 1.7, .9, 120), (-3.4, 4.45, 1.5, .65, 100), (-1.4, 4.6, 1.5, .55, 90),
                                  (.9, 4.4, 1.5, .5, 85), (2.9, 3.95, 1.1, .5, 55), (4.6, 4.55, 1.2, .5, 45),
                                  (-6.9, 3.2, .9, .8, 40)):
            for i in range(n):
                x = random.gauss(cx, rx * .5); z = random.gauss(cz, rz * .45)
                inst(random.choice(pads), (x, T + random.uniform(-.7, .9), z), s=random.uniform(.6, 1.0), tilt=.6)

    # lanternes suspendues
    metal = M('7A5A2E', .45); feu = M('FFC45E', .4, emit=5.5, bump=0)
    for x, y0, z1, z0 in ((-3.75, T - .5, 3.0, 2.55), (1.5, T - .1, 3.5, 2.95)):
        tube([(x, y0, z1 + .25), (x, y0, z0 + .2)], .012, metal)
        cyl((x, y0, z0 + .2), .15, .09, metal, r2=.05)
        ball((x, y0, z0), (.1, .1, .14), feu)
        cyl((x, y0, z0 - .16), .12, .05, metal)
        for k in range(4):
            a = k / 4 * TAU + .4
            tube([(x + .11 * math.cos(a), y0 + .11 * math.sin(a), z0 - .15), (x + .11 * math.cos(a), y0 + .11 * math.sin(a), z0 + .17)], .011, metal)

    lointain(decor, P, bois, path_x)
    if hiver:
        flocon = proto(lambda: ball((0, 0, 0), .022, M('FFFFFF', .4, emit=.5, bump=0)))
        for i in range(500):
            inst(flocon, (random.uniform(-9, 9), random.uniform(7, 18), random.uniform(.3, 4.8)), s=random.uniform(.5, 1.3))

    camera((0, -0.4, 3.5), (0, 9.6, 3.5 - 10 * math.tan(math.radians(11.5))), 36)


def lointain(decor, P, bois, path_x):
    """Le milieu et le fond du jardin : prairie fleurie, cloture, maisonnette, bosquets et collines boisees."""
    hiver, jap = decor == 'hiver', decor == 'japonais'
    printemps = decor == 'printemps'
    random.seed(sum(map(ord, 'lointain' + decor)))
    blanc = M('F4F8FF', .55, bump=.4)
    fin = 30.0  # ou le chemin arrive : la porte de la maison

    def sol(x, y): return (x, y, ground_z(x, y))

    # collines, en trois plans
    for x, y, sx, sz, c in ((-17, 42, 14, 3.2, 0), (2, 47, 15, 3.0, 1), (20, 41, 12, 3.4, 0),
                            (-30, 52, 16, 5.0, 1), (-6, 58, 18, 4.6, 0), (24, 55, 18, 5.2, 1)):
        lump((x, y, -.3), (sx, 6, sz), M(P['hill'][c], .95), amp=.12)

    # couronnes d'arbres pleines, comme des boules de pate
    teintes = list(P['leaf'])
    if printemps: teintes = ['F6AFC4', 'F9C9D8', P['leaf'][0], P['leaf'][2], 'FFF1F4']

    def feuillu(c):
        def f():
            tube([(0, 0, 0), (.04, 0, .8), (0, 0, 1.4)], [.2, .13, .1], bois)
            m = M(c, .85, bump=.6)
            feuilles = leafpad(m, n=16, r=.3, ls=.19)
            for x, y, z, r in ((0, 0, 1.95, .82), (-.55, 0, 1.6, .55), (.57, .05, 1.65, .57), (.1, -.1, 2.55, .52)):
                lump((x, y, z), (r, r * .85, r * .86), m, amp=.2, freq=2.4)
                for i in range(int(46 * r)):
                    v = Vector((random.gauss(0, 1), -abs(random.gauss(0, 1)), random.gauss(0, 1))).normalized()
                    inst(feuilles, (x + v.x * r, y + v.y * r * .85, z + v.z * r * .86), s=random.uniform(.55, .8))
        return proto(f)

    def sapin(c):
        def f():
            tube([(0, 0, 0), (0, 0, .7)], [.18, .14], bois)
            vert = M(c, .85, bump=.7)
            for k in range(4):
                r, z = .95 - k * .19, .85 + k * .48
                cyl((0, 0, z), r, .75, vert, r2=.05, bev=.14)
                if hiver: lump((0, 0, z + .26), (r * .55, r * .55, .13), blanc, sub=3)
        return proto(f)

    sapins = [sapin(c) for c in (P['leaf'] if hiver else ['5E7F3A', '4F7340', '6C8A3A'])]
    arbres = sapins if hiver else [feuillu(c) for c in teintes]

    def planter(x, y, s, protos=None):
        inst(random.choice(protos or arbres), sol(x, y), rz=random.uniform(-.5, .5), s=s)

    # maisonnette au bout du chemin (petite pagode au jardin japonais)
    mx, my = path_x(fin) - .1, fin + 1.6
    mz = ground_z(mx, my)
    mur = M('F1DFBE', .8, bump=.5)
    porte = M('8A5A33', .8)
    lumiere = M('FFC45E', .4, emit=3.2, bump=0)
    toit = M('F4F8FF', .55) if hiver else M({'japonais': '9E3B33', 'automne': '8A3B22'}.get(decor, 'C4603F'), .7, bump=.7)

    poutre = M('7A5030', .85, bump=.8)
    tuiles = [M(c, .75, bump=.9) for c in (['F4F8FF', 'E3ECF7', 'FFFFFF'] if hiver else
              {'japonais': ['9E3B33', 'B5473C', '832E28'], 'automne': ['8A3B22', 'A5492A', '73301C']}.get(decor, ['C4603F', 'D4734C', 'A94E33']))]
    pierre = [M(c, .95, bump=1.0) for c in (P['stone'], 'B8AD9C', 'A39787')]

    def toiture(z, demi, haut):
        """toit a quatre pans couvert de tuiles rondes, rang par rang"""
        cyl((mx, my, z + haut / 2), demi * 1.38, haut, toit, r2=.06, bev=.06, rot=(0, 0, math.pi / 4), seg=4)
        rangs = max(4, int(haut / .15))
        for k in range(rangs):
            u = k / rangs
            c = demi * (1 - u) + .06 * u
            zz = z + haut * u + .03
            n = max(2, int(2 * c / .17))
            for i in range(n):
                t = -c + 2 * c * (i + .5) / n
                for x, y, rz in ((mx + t, my - c, 0), (mx - c, my + t, math.pi / 2), (mx + c, my + t, math.pi / 2)):
                    ball((x, y, zz), (.1, .07, .055), random.choice(tuiles), rot=(0, 0, rz))
        for sx in (-1, 1):
            tube([(mx + sx * demi, my - demi, z + .05), (mx, my, z + haut + .02)], .06, tuiles[2])

    if jap:
        for k in range(3):
            w, z = 1.25 - k * .27, mz + k * 1.05
            box((mx, my, z + .42), (w * 1.5, w * 1.3, .84), mur, bev=.08)
            for sx in (-1, -.34, .34, 1):
                box((mx + sx * w * .74, my - w * .66, z + .42), (.07, .06, .84), poutre, bev=.015)
            box((mx, my - w * .66, z + .38), (.32, .07, .5), lumiere if k else porte, bev=.02)
            box((mx, my - w * .7, z + .38), (.03, .03, .5), poutre, bev=.008)
            box((mx, my - w * .68, z + .1), (w * 1.7, .14, .05), poutre, bev=.015)
            toiture(z + .8, w * 1.12, .45)
        cyl((mx, my, mz + 3.62), .04, .3, M('E0A93C', .4))
        ball((mx, my, mz + 3.82), .12, M('E0A93C', .4))
    else:
        box((mx, my, mz + .75), (2.5, 1.9, 1.5), mur, bev=.12)
        for i in range(70):  # soubassement en pierres
            x = -1.25 + 2.5 * (i % 14 + random.uniform(.2, .8)) / 14
            lump((mx + x, my - .96, mz + .06 + (i % 5) * .07), (.11, .07, .055), random.choice(pierre), amp=.2, sub=2)
        for x in (-1.22, -.4, .4, 1.22):  # colombages
            box((mx + x, my - .96, mz + .9), (.09, .06, 1.15), poutre, bev=.015)
        for z in (.4, 1.43):
            box((mx, my - .97, mz + z), (2.54, .06, .09), poutre, bev=.015)
        toiture(mz + 1.48, 1.52, 1.25)
        for i in range(30):  # cheminee en briques
            z = mz + 1.95 + (i // 3) * .09
            box((mx + .64 + (i % 3) * .115, my + .05, z), (.105, .34, .075), M(random.choice(['B5654A', 'C4744F', '9E5238']), .9, bump=1.0), bev=.012)
        box((mx + .755, my + .05, mz + 2.88), (.46, .44, .08), M(P['stone'], .9), bev=.025)
        for i, r in enumerate((.12, .17, .22)):  # fumee
            lump((mx + .8 + i * .22, my, mz + 3.15 + i * .36), (r, r * .8, r * .8), M('FFF6EC', 1, emit=.25, bump=0, alpha=.55), amp=.2)
        # porte arrondie, planches et poignee
        box((mx, my - .98, mz + .46), (.52, .08, .86), porte, bev=.03)
        cyl((mx, my - .98, mz + .88), .26, .08, porte, rot=(math.pi / 2, 0, 0))
        torus((mx, my - 1.02, mz + .88), .27, .04, poutre, rot=(math.pi / 2, 0, 0))
        for x in (-.13, 0, .13):
            box((mx + x, my - 1.03, mz + .52), (.012, .02, .86), poutre, bev=.003)
        cyl((mx, my - 1.03, mz + .88), .1, .03, lumiere, rot=(math.pi / 2, 0, 0))
        ball((mx + .16, my - 1.06, mz + .46), .04, M('E0A93C', .3))
        box((mx, my - 1.12, mz + .04), (.75, .32, .1), pierre[1], bev=.03)
        cyl((mx + .38, my - 1.04, mz + .92), .055, .13, lumiere)
        cyl((mx + .38, my - 1.04, mz + 1.02), .08, .06, poutre, r2=.01)
        volet = M('F4F8FF' if hiver else {'printemps': '8FB8B0', 'automne': '6F7A2E'}.get(decor, '5F8F8A'), .75, bump=.7)
        for dx in (-.81, .81):
            box((mx + dx, my - .98, mz + .92), (.42, .07, .46), lumiere, bev=.03)
            box((mx + dx, my - 1.03, mz + .92), (.035, .03, .46), poutre, bev=.008)
            box((mx + dx, my - 1.03, mz + .92), (.44, .03, .035), poutre, bev=.008)
            box((mx + dx, my - 1.02, mz + 1.17), (.54, .09, .06), poutre, bev=.015)
            for sx in (-1, 1):
                box((mx + dx + sx * .3, my - 1.01, mz + .92), (.15, .06, .48), volet, bev=.02)
                for h in (.78, .92, 1.06):
                    box((mx + dx + sx * .3, my - 1.05, mz + h), (.11, .02, .02), poutre, bev=.004)
            box((mx + dx, my - 1.07, mz + .62), (.58, .17, .12), porte, bev=.03)
            for i in range(9):
                x = mx + dx - .24 + i * .06
                ball((x, my - 1.12, mz + .71 + random.uniform(-.015, .03)), .045,
                     M('F4F8FF' if hiver else random.choice([f_[0] for f_ in P['flowers']]), .8))
                ball((x, my - 1.08, mz + .67), .04, M('5F8A2C', .9))
        if not hiver:  # lierre sur un angle
            feuille = leafpad(M('6F9A2E', .85, bump=.6), n=12, r=.12, ls=.09)
            for i in range(60):
                inst(feuille, (mx - 1.25 + random.uniform(-.06, .24) * (1 - i / 80), my - .98, mz + i * .025), s=random.uniform(.6, 1.0))

    # le chemin continue jusqu'a la porte
    pierres = [pebble(M(P['stone'], .85, bump=.6), s) for s in (1.0, .85, 1.15)]
    y = 24.2
    while y < fin:
        inst(random.choice(pierres), (path_x(y), y, ground_z(path_x(y), y) + .03), rz=random.uniform(-.5, .5), s=1.05)
        y += .74

    # petite cloture, ouverte sur le chemin
    bois_clair = M('C08A55', .8, bump=.6)
    yc = 22.6
    for x0, x1 in ((-12.0, path_x(yc) - 1.0), (path_x(yc) + 1.0, 12.0)):
        n = max(2, int((x1 - x0) / .95))
        xs = [x0 + (x1 - x0) * i / n for i in range(n + 1)]
        hauts = [(x, yc + .35 * math.sin(x * .5)) for x in xs]
        for x, yy in hauts:
            z = ground_z(x, yy)
            cyl((x, yy, z + .4), .085, .82, bois_clair, bev=.035)
            if hiver: ball((x, yy, z + .84), (.13, .13, .07), blanc)
        for h in (.33, .64):
            tube([(x, yy - .08, ground_z(x, yy) + h) for x, yy in hauts], .045, bois_clair, res=6)

    # bosquets : trois rangees serrees, avec la maison degagee au milieu
    for y0, pas, taille in ((27.5, 2.1, (.8, 1.1)), (33.5, 1.9, (.95, 1.3)), (38.0, 1.8, (.9, 1.3))):
        x = -21.0
        while x < 21.0:
            xx, yy = x + random.uniform(-.5, .5), y0 + random.uniform(-1.1, 1.1)
            if not (abs(xx - mx) < (3.4 if y0 < 33 else 1.6) and y0 < 36):
                planter(xx, yy, random.uniform(*taille))
            x += pas
    for x, y, s in ((-9.5, 20.5, 1.0), (-7.0, 24.6, .8), (8.2, 21.5, 1.05), (10.8, 25.0, 1.1), (-12.5, 24.0, 1.15),
                    (6.3, 26.0, .75), (-3.9, 28.3, .7), (5.0, 31.5, .85)):
        planter(x, y, s)

    # petits arbres sur les collines, pour donner de la profondeur
    for x, y, sx, sz in ((-17, 42, 14, 3.2), (2, 47, 15, 3.0), (20, 41, 12, 3.4), (-30, 52, 16, 5.0),
                         (-6, 58, 18, 4.6), (24, 55, 18, 5.2)):
        for i in range(46):
            u, v = random.uniform(-.92, .92), random.uniform(-.95, .1)
            reste = 1 - u * u - v * v
            if reste <= .03: continue
            inst(random.choice(sapins if i % 3 == 0 else arbres), (x + u * sx, y + v * 6, -.55 + sz * math.sqrt(reste)),
                 s=random.uniform(.38, .62))

    # massifs ronds entre la prairie et les arbres
    def massif_rond(c, fleur):
        def f():
            m = M(c, .85, bump=.7)
            for x, z, r in ((0, .28, .48), (-.42, .17, .32), (.44, .18, .34)):
                lump((x, 0, z), (r, r * .8, r * .78), m, amp=.22, freq=2.6)
                if fleur:
                    for i in range(14):
                        v = Vector((random.gauss(0, 1), -abs(random.gauss(0, 1)), abs(random.gauss(0, 1)))).normalized()
                        ball((x + v.x * r, v.y * r * .8, z + v.z * r * .78), .05, M(fleur))
        return proto(f)

    if not hiver:
        fleuris = [P['flowers'][i % len(P['flowers'])][0] for i in range(3)]
        ronds = [massif_rond(P['grass'][i], fleuris[i]) for i in range(3)] + [massif_rond(P['leaf'][0], None)]
    else:
        ronds = [massif_rond('F4F8FF', None), massif_rond('E3ECF7', None), massif_rond('517E63', 'F4F8FF')]

    def libre(x, y, m): return abs(x - path_x(y)) > m and not (abs(x - mx) < 2.0 and abs(y - my) < 2.2)

    for y0, n in ((23.6, 30), (26.0, 26)):
        for i in range(n):
            x, y = -17 + 34 * (i + random.random()) / n, y0 + random.uniform(-.7, .9)
            if libre(x, y, 1.1):
                inst(random.choice(ronds), sol(x, y), rz=random.uniform(-.4, .4), s=random.uniform(.75, 1.25))
    for i in range(34):  # quelques touffes avant la cloture
        x, y = random.uniform(-12, 12), random.uniform(19.0, 21.8)
        if libre(x, y, 1.3):
            inst(random.choice(ronds), sol(x, y), rz=random.uniform(-.4, .4), s=random.uniform(.45, .8))

    # prairie : herbe et fleurs serrees jusqu'aux arbres
    if hiver:
        sec = tuft(M('A9A079'), n=7, h=.28)
        for i in range(700):
            x, y = random.uniform(-17, 17), random.uniform(17, 34)
            if libre(x, y, .8): inst(sec, sol(x, y), s=random.uniform(.7, 1.2), tilt=.25)
        for i in range(260):
            x, y = random.uniform(-17, 17), random.uniform(18, 34)
            if libre(x, y, .9):
                lump((x, y, ground_z(x, y) - .03), (random.uniform(.3, .8), random.uniform(.25, .55), random.uniform(.08, .2)), blanc, sub=3)
    else:
        herbes = [tuft(M(c), n=11, h=.26) for c in P['grass']]
        for i in range(7500):
            x, y = random.uniform(-18, 18), random.uniform(17, 34)
            if libre(x, y, .6): inst(random.choice(herbes), sol(x, y), s=random.uniform(.8, 1.4), tilt=.2)
        fleurs = [daisy(M(a), M(b), M(P['grass'][2]), h=.34) for a, b in P['flowers']]
        for i in range(110):  # par petits bouquets
            cx, cy, f = random.uniform(-15, 15), random.uniform(17.5, 29), random.choice(fleurs)
            for k in range({'automne': 6, 'japonais': 7}.get(decor, 11)):
                x, y = random.gauss(cx, .45), random.gauss(cy, .45)
                if libre(x, y, .7): inst(f, sol(x, y), s=random.uniform(.9, 1.35), tilt=.12)
