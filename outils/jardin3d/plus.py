# La suite du catalogue : huit objets de plus par décor. Chargé après details.py.

def _pattes(col, pts, s=(.13, .17, .1)):
    for x, y in pts: ball((x, y, .08), s, col)

def animal(poil, clair, corps=(.52, .45, .5), tete=.38, zt=1.12, museau=True, n=(1500, 900), long=.05):
    """base commune : corps assis, tête ronde, museau"""
    c, t = (0, .06, corps[2] + .03), (0, -.08, zt)
    ball(c, corps, poil); ball(t, (tete, tete * .9, tete * .92), poil)
    face = [((s * tete * .38, -.08 - tete * .88, zt + tete * .12), tete * .22) for s in (-1, 1)] + [((0, -.08 - tete * .9, zt - tete * .22), tete * .38)]
    poils(c, corps, poil, n[0], long); poils(t, (tete, tete * .9, tete * .92), poil, n[1], long * .8, sauf=face)
    ball((0, -corps[1] + .14, corps[2] - .02), (corps[0] * .62, .22, corps[2] * .68), clair)
    if museau:
        ball((0, -.08 - tete * .8, zt - tete * .24), (tete * .42, tete * .3, tete * .3), clair)
        ball((0, -.08 - tete * 1.09, zt - tete * .14), (tete * .13, tete * .08, tete * .09), noir())
        tube([(0, -.08 - tete * 1.09, zt - tete * .23), (0, -.08 - tete * 1.07, zt - tete * .34)], .008, noir())
    yeux(0, -.08 - tete * .86, zt + tete * .12, dx=tete * .38, r=tete * .13)
    joues(0, -.08 - tete * .8, zt - tete * .18, dx=tete * .66, r=tete * .15)

def oreilles(mat, dedans, x, z, s, y=-.05):
    for k in (-1, 1):
        ball((k * x, y, z), s, mat); ball((k * x, y - s[1] * .75, z), (s[0] * .55, s[1] * .5, s[2] * .55), dedans)

# ---------------------------------------------------------------- été
def parasol(d):
    tube([(0, 0, 0), (0, 0, 1.75)], .035, V('C08A4E', 'A9743C', 20))
    apex = Vector((0, 0, 1.98)); n = 12
    for i in range(n):
        bm = bmesh.new()
        a, b = i / n * TAU, (i + 1) / n * TAU
        vs = [bm.verts.new(p) for p in (apex, (math.cos(a), math.sin(a), 1.55), (math.cos(b), math.sin(b), 1.55))]
        bm.faces.new(vs)
        o = obj(mesh_from_bm(bm, 'pan', M('E8736A' if i % 2 else 'FFF1DA', .7, bump=.5)), (0, 0, 0))
        o.modifiers.new('s', 'SOLIDIFY').thickness = .03
        ball((math.cos(a), math.sin(a), 1.53), .045, M('FFF1DA'))
    ball((0, 0, 2.02), .07, M('E8736A'))
    cyl((0, -.5, .04), .62, .06, V('8FC7D9', 'F4F4EE', 5), bev=.02)
    ball((.25, -.6, .2), .13, M('FFC62E', .5)); tube([(.25, -.6, .3), (.33, -.6, .45)], .012, M('E8736A'))
    touffe_herbe(.4, decor=d)

def hamac(d):
    bois = V('A9743C', '7C5026', 12)
    for s in (-1, 1):
        tube([(s * 1.2, 0, 0), (s * 1.12, 0, 1.15)], .075, bois)
        tube([(s * 1.12, 0, 1.05), (s * .8, 0, .78)], .016, M('E9DFC8'))
        lump((s * 1.2, 0, .04), (.25, .25, .09), M('6F9A2E', .95, bump=1.0), amp=.3)
    for i in range(9):
        y = -.3 + i * .075
        tube([(-.82, y * .4, .8), (-.45, y, .45), (0, y, .34), (.45, y, .45), (.82, y * .4, .8)], .042, M(['7FB8B0', 'FFF1DA', 'F2B56B'][i % 3], .9, bump=.9))
    ball((-.5, 0, .58), (.2, .26, .12), V('F4B3A6', 'FFF1DA', 14), rot=(0, .45, 0))

def fontaine(d):
    p = V('E6DCC8', 'CBBFA8', 8, .9); eau = M('9AD4E8', .08, bump=.25)
    cyl((0, 0, .14), 1.0, .28, p, bev=.07); torus((0, 0, .3), .95, .09, p); cyl((0, 0, .29), .9, .03, eau, bev=0)
    cyl((0, 0, .6), .16, .68, p, r2=.12); cyl((0, 0, 1.0), .2, .18, p, r2=.48, bev=.05); torus((0, 0, 1.09), .45, .06, p)
    cyl((0, 0, 1.09), .43, .03, eau, bev=0); cyl((0, 0, 1.3), .08, .4, p)
    ball((0, 0, 1.52), .11, p)
    jet = M('CDEEFA', .05, emit=.25, bump=0)
    for i in range(6):
        a = i / 6 * TAU; cs, sn = math.cos(a), math.sin(a)
        tube([(0, 0, 1.62), (.2 * cs, .2 * sn, 1.78), (.42 * cs, .42 * sn, 1.12)], [.022, .02, .014], jet)
        tube([(.47 * cs, .47 * sn, 1.08), (.62 * cs, .62 * sn, .95), (.7 * cs, .7 * sn, .33)], [.018, .016, .012], jet)
    for i in range(3): leafshape((random.uniform(-.6, .6), -.6, .33), .16, V('7FAE45', '5F8A2C', 18), (0, 0, random.uniform(0, TAU)))

def arrosoir_fleuri(d):
    z = V('8FB8B0', '6F9C94', 9, .5)
    cyl((0, 0, .42), .42, .8, z, r2=.36, bev=.08)
    for h in (.12, .74): torus((0, 0, h), .41 - h * .06, .028, M('E9E2D0', .4))
    tube([(-.36, 0, .25), (-.75, 0, .6), (-1.02, 0, .95)], [.09, .065, .05], z); cyl((-1.07, 0, 1.0), .13, .09, z, rot=(0, -.75, 0))
    tube([(.3, 0, .74), (.72, 0, .78), (.72, 0, .35), (.4, 0, .22)], .045, z)
    for i in range(16):
        x, y = random.uniform(-.28, .28), random.uniform(-.25, .2); h = random.uniform(1.0, 1.4)
        tube([(x * .4, y * .4, .75), (x, y, h)], .012, M('5F8A2C'))
        fleur(x, y - .03, h, random.choice(['F59BB0', 'FFF6E6', 'FFC62E', 'B48AD8']), r=.07)
    touffe_herbe(.45, decor=d)

def panier_de_fraises(d):
    panier(0, 0, .02, .6)
    rouge = V('E0453A', 'C4302C', 14, .4, .4)
    for i in range(38):
        a = random.uniform(0, TAU); q = math.sqrt(random.random()) * .46
        x, y = q * math.cos(a), q * math.sin(a); z = .52 + (1 - q / .5) * .22 + random.uniform(-.03, .05)
        ball((x, y, z), (.1, .1, .12), rouge)
        for k in range(5): ball((x + random.uniform(-.06, .06), y - .095, z + random.uniform(-.06, .05)), .008, M('FFE08A', .5))
        for k in range(4): leafshape((x, y, z + .11), .05, M('5F9A34'), (0, -.2, k * 1.6))
    for s in (-1, 1): fleur(s * .45, -.52, .16, 'FFF6E6', r=.07)
    touffe_herbe(.6, decor=d)

def tortue(d):
    peau = V('9DBE5A', '7FA044', 16, .6); ecaille = V('8A6A32', '6B4E22', 9, .6)
    for x in (-.55, .45):
        for y in (-.28, .25): ball((x, y, .12), (.17, .15, .13), peau)
    ball((0, 0, .4), (.72, .56, .34), ecaille)
    for p, nm in _surface((0, 0, .42), (.7, .54, .34), 46):
        if nm.z > .05: ball(tuple(p), (.12, .11, .05), V('B8913F', '96732E', 12), rot=nm.to_track_quat('Z', 'Y').to_euler())
    torus((0, 0, .27), .6, .055, V('C9A75A', 'A8883C', 14))
    tube([(-.5, -.1, .35), (-.72, -.22, .55)], [.17, .15], peau); ball((-.78, -.25, .66), (.25, .23, .23), peau)
    yeux(-.8, -.45, .72, dx=.09, r=.038); joues(-.8, -.43, .6, dx=.15, r=.04)
    tube([(-.85, -.475, .6), (-.8, -.488, .575), (-.75, -.475, .6)], .008, noir())
    tube([(.68, 0, .22), (.86, -.02, .14)], [.07, .02], peau)
    touffe_herbe(.5, decor=d)

def coccinelle(d):
    rouge = V('E0453A', 'C4302C', 20, .3, .2)
    ball((0, 0, .55), (.5, .44, .34), rouge); ball((0, -.4, .55), (.26, .2, .23), noir())
    tube([(0, -.3, .8), (0, 0, .9), (0, .4, .72)], .012, noir())
    for x, y, z in ((-.22, -.2, .83), (.22, -.2, .83), (-.34, .08, .79), (.34, .08, .79), (-.14, .2, .86), (.14, .2, .86)):
        nm = Vector((x / .25, y / .194, (z - .55) / .116)).normalized()
        z = .55 + .34 * math.sqrt(max(0, 1 - (x / .5) ** 2 - (y / .44) ** 2)) - .012
        ball((x, y, z), (.085, .085, .03), noir(), rot=nm.to_track_quat('Z', 'Y').to_euler())
    for s in (-1, 1):
        ball((s * .09, -.575, .61), .055, M('FFFFFF', .3)); ball((s * .09, -.622, .61), .028, noir())
        tube([(s * .08, -.5, .73), (s * .2, -.56, .93)], .012, noir()); ball((s * .2, -.56, .94), .035, noir())
    tube([(-.07, -.595, .5), (0, -.61, .47), (.07, -.595, .5)], .009, M('FFFFFF'))

def _papillon(col, bord, corps):
    for s in (-1, 1):
        for (x, z, rx, rz, t) in ((.42, .78, .42, .34, -.35), (.33, .3, .29, .25, .5)):
            ball((s * x, .02, z), (rx, .05, rz), V(bord, col, 6, .6), rot=(0, s * t, 0))
            ball((s * x * .95, -.02, z), (rx * .68, .05, rz * .66), V(col, 'FFFFFF' if corps else col, 4, .6), rot=(0, s * t, 0))
        for i in range(3): ball((s * (.56 + i * .05), -.07, .9 - i * .15), .03, M('FFFFFF', .4))
    m = V('5A4030', '3A281C', 20)
    for i in range(7): ball((0, -.04, .16 + i * .11), (.075, .075, .075), m)
    ball((0, -.07, .98), .12, m)
    for s in (-1, 1):
        tube([(s * .04, -.09, 1.07), (s * .14, -.1, 1.28), (s * .26, -.1, 1.34)], .011, m); ball((s * .26, -.1, 1.34), .032, m)
    yeux(0, -.175, 1.01, dx=.05, r=.028)

def papillon_bleu(d): _papillon('7FB8E8', '4A78C0', True)

# ---------------------------------------------------------------- printemps
def lapin(d):
    poil = V('E9DCCB', 'D6C3AA', 8); clair = V('FFF8F0', 'F2E8DA', 14); rose = V('F4B3A6', 'E99B92', 20)
    animal(poil, clair, corps=(.48, .42, .46), tete=.36, zt=1.06)
    for s in (-1, 1):
        ball((s * .17, -.02, 1.68), (.11, .08, .4), poil, rot=(0, s * .18, 0))
        ball((s * .175, -.09, 1.68), (.06, .035, .31), rose, rot=(0, s * .18, 0))
        ball((s * .18, -.4, .45), (.09, .09, .16), clair)
    _pattes(clair, ((-.28, -.36), (.28, -.36)), (.17, .24, .1))
    ball((.44, .22, .34), .17, clair); poils((.44, .22, .34), (.17, .17, .17), clair, 250, .07)
    fleur(-.5, -.42, .22, 'F59BB0', r=.08); touffe_herbe(.6, decor=d)

def canetons(d):
    for x, y, s in ((-.6, .1, 1.0), (.12, -.18, .82), (.72, .08, .7)):
        j = V('FFDA4A', 'FFC82E', 10)
        c, t = (x, y, .34 * s), (x - .1 * s, y - .12 * s, .8 * s)
        ball(c, (.38 * s, .32 * s, .3 * s), j); ball(t, .25 * s, j)
        poils(c, (.38 * s, .32 * s, .3 * s), j, 420, .045)
        bec = V('F2932B', 'E8791C', 20, .45)
        ball((t[0], t[1] - .27 * s, t[2] - .04 * s), (.11 * s, .1 * s, .045 * s), bec)
        yeux(t[0], t[1] - .22 * s, t[2] + .04 * s, dx=.11 * s, r=.034 * s)
        for k in (-1, 1):
            ball((x + k * .34 * s, y, .38 * s), (.07 * s, .17 * s, .13 * s), j, rot=(0, k * -.4, 0))
            ball((x + k * .13 * s, y - .16 * s, .03), (.1 * s, .14 * s, .035), bec)
    touffe_herbe(.85, 40, decor=d)

def abeille(d):
    j = V('FFC62E', 'F2AE1C', 14); n = V('3A2A1C', '221810', 20)
    ball((.12, 0, .6), (.44, .36, .36), j)
    for x, r in ((.14, .355), (.36, .29)): torus((x, 0, .6), r, .055, n, rot=(0, math.pi / 2, 0))
    ball((-.34, -.04, .64), .3, j); poils((-.34, -.04, .64), (.3, .3, .3), j, 380, .05, sauf=[((-.4, -.33, .68), .17)])
    yeux(-.4, -.32, .7, dx=.11, r=.045); joues(-.4, -.3, .58, dx=.17, r=.045)
    tube([(-.46, -.335, .56), (-.4, -.35, .53), (-.34, -.335, .56)], .009, noir())
    aile = M('EAF6FF', .12, bump=.05, alpha=.6)
    for x, y, rz in ((-.02, -.05, -.45), (.3, .1, .45)): ball((x, y, 1.12), (.17, .05, .34), aile, rot=(0, rz, 0))
    for s in (-1, 1):
        tube([(-.36, s * .08, .9), (-.46, s * .16, 1.08)], .012, n); ball((-.46, s * .16, 1.09), .03, n)
    tube([(.54, 0, .6), (.68, 0, .58)], [.05, .002], n)

def cerf_volant(d):
    pts = ((0, 0, 2.3), (-.6, 0, 1.6), (0, 0, .8), (.6, 0, 1.6)); milieu = (0, -.06, 1.6)
    for i, col in enumerate(('F59BB0', 'FFC62E', '7FB8E8', '9DB586')):
        bm = bmesh.new(); bm.faces.new([bm.verts.new(p) for p in (milieu, pts[i], pts[(i + 1) % 4])])
        o = obj(mesh_from_bm(bm, 'voile', M(col, .7, bump=.5)), (0, 0, 0)); o.modifiers.new('s', 'SOLIDIFY').thickness = .03
        tube([pts[i], pts[(i + 1) % 4]], .022, V('C08A4E', 'A9743C', 20))
    tube([pts[0], milieu, pts[2]], .018, M('C08A4E')); tube([pts[1], milieu, pts[3]], .018, M('C08A4E'))
    queue = [(0, 0, .8), (.2, 0, .55), (-.1, 0, .35), (.12, 0, .1)]
    tube(queue, .012, M('E9DFC8'))
    for i, p in enumerate(queue[1:]):
        for s in (-1, 1): ball((p[0] + s * .09, p[1], p[2]), (.09, .035, .055), M(['F59BB0', 'FFC62E', '7FB8E8'][i], .8), rot=(0, s * .3, 0))

def balancoire(d):
    bois = V('C08A4E', '96622E', 10)
    for s in (-1, 1):
        for y in (-.4, .4): tube([(s * 1.0, y, 0), (s * .86, 0, 1.9)], .065, bois)
    tube([(-1.0, 0, 1.9), (1.0, 0, 1.9)], .075, bois)
    for s in (-1, 1): tube([(s * .36, 0, 1.86), (s * .36, 0, .56)], .018, V('E9DFC8', 'C9B98F', 30))
    box((0, 0, .52), (.92, .36, .09), V('F4B3A6', 'E99B92', 12), .04)
    for x in (-.85, -.4, .2, .6):
        h = 1.9
        fleur(x, -.09, h + .02, random.choice(['F59BB0', 'FFF6E6', 'B48AD8']), r=.075); leafshape((x + .13, -.07, h), .11, M('6F9A2E'), (.6, 0, 0))
    touffe_herbe(.7, decor=d)

def nid_d_oeufs(d):
    brins = [V(a, b, 14, .9, .9) for a, b in (('8A5A2E', '6E451F'), ('A9743C', '7C5026'), ('C49A5C', '8F6430'))]
    for i in range(320):
        z = random.uniform(.03, .36); R = .55 + random.uniform(-.1, .1) + z * .25
        a = random.uniform(0, TAU); da = random.uniform(.5, 1.3)
        tube([(R * math.cos(a + da * k / 2), R * math.sin(a + da * k / 2), z + random.uniform(-.05, .05)) for k in range(3)], [.016, .015, .008], random.choice(brins), res=6)
    lump((0, 0, .1), (.52, .52, .12), brins[1], amp=.1)
    for x, y, col, rz in ((-.24, .02, 'BFE3E0', -.25), (.22, .08, 'F6D5C8', .22), (0, -.2, 'FFF1C8', .04)):
        ball((x, y, .43), (.19, .19, .26), V(col, 'FFFFFF', 22, .45, .2), rot=(0, rz, 0))
    for s in (-1, 1): fleur(s * .62, -.4, .2, 'F59BB0', r=.08)
    touffe_herbe(.65, decor=d)

def jardiniere(d):
    bois = V('C08A4E', '9A6A34', 8)
    for z in (.18, .42): box((0, 0, z), (1.7, .55, .22), bois, .05)
    for x in (-.8, 0, .8): box((x, -.29, .3), (.1, .06, .52), V('96622E', '7C5026', 12), .02)
    lump((0, 0, .56), (.8, .25, .1), V('6B4426', '4A2E18', 10), amp=.25)
    v = M('5F8A2C'); tiges = [(-.62, 'F59BB0'), (-.38, 'FFF6E6'), (-.12, 'B48AD8'), (.14, 'FFC62E'), (.4, 'F59BB0'), (.66, 'E8736A')]
    for x, col in tiges:
        h = random.uniform(.9, 1.2); tube([(x, 0, .5), (x + .03, -.02, h)], .016, v)
        fleur(x + .03, -.06, h, col, r=.095)
        for s in (-1, 1): leafshape((x + s * .1, -.05, .66), .14, V('6F9A2E', '96BC4C', 18), (.6, -s * .5, 0 if s > 0 else math.pi))

# ---------------------------------------------------------------- automne
def renard(d):
    roux = V('E0742E', 'C45A1C', 7); clair = V('FFF4E6', 'F2E4CF', 14); sombre = V('5A3018', '3A1E0E', 20)
    animal(roux, clair, corps=(.46, .42, .52), tete=.38, zt=1.18)
    for s in (-1, 1):
        cyl((s * .24, -.02, 1.56), .15, .34, roux, r2=.012, bev=.04, rot=(0, s * .32, 0))
        cyl((s * .235, -.09, 1.53), .08, .22, sombre, r2=.006, bev=.015, rot=(0, s * .32, 0))
        ball((s * .24, -.34, 1.03), (.14, .09, .12), clair)
        tube([(s * .18, -.3, .55), (s * .18, -.4, .1)], [.1, .09], roux)
    _pattes(sombre, ((-.18, -.43), (.18, -.43)), (.11, .14, .09))
    queue = [(.3, .2, .25), (.75, .0, .22), (.72, -.35, .2), (.35, -.55, .17)]
    tube(queue, [.2, .24, .2, .06], roux)
    for i in range(3):
        for t in range(9):
            q = Vector(queue[i]).lerp(Vector(queue[i + 1]), (t + .5) / 9); r = (.2, .22, .16)[i]
            poils(tuple(q), (r, r, r), clair if i == 2 and t > 3 else roux, 110, .09)
    for i in range(6): leafshape((random.uniform(-.7, .7), random.uniform(-.65, -.35), .04), .17, M(random.choice(['D9662A', 'C9443A', 'E0A93C'])), (0, 0, random.uniform(0, TAU)))

def ecureuil(d):
    roux = V('B8662E', '934C1E', 9); clair = V('FBE6CC', 'F0D2AC', 14)
    animal(roux, clair, corps=(.38, .34, .46), tete=.33, zt=1.02, n=(900, 700))
    oreilles(roux, clair, .2, 1.34, (.09, .07, .15))
    for s in (-1, 1): tube([(s * .2, -.04, 1.45), (s * .24, -.04, 1.62)], [.025, .002], roux)
    queue = [(.2, .35, .2), (.72, .3, .5), (.72, .25, 1.15), (.42, .2, 1.5)]
    for i in range(3):
        for t in range(8):
            q = Vector(queue[i]).lerp(Vector(queue[i + 1]), (t + .5) / 8); r = (.16, .25, .24)[i]
            ball(tuple(q), r, roux); poils(tuple(q), (r, r, r), roux, 130, .1)
    ball((0, -.44, .56), (.13, .12, .15), V('C08A4E', '9A6A34', 20)); cyl((0, -.44, .69), .14, .07, V('7C5026', '5A3818', 30), r2=.06)
    for s in (-1, 1): ball((s * .14, -.4, .54), (.08, .1, .07), roux)
    _pattes(roux, ((-.24, -.24), (.24, -.24)), (.14, .2, .09))
    touffe_herbe(.5, decor=d)

def hibou(d):
    brun = V('9A6A3E', '74492A', 8); clair = V('F2DFC0', 'D8BC90', 12); bec = V('F2A32B', 'D9801C', 20, .45)
    cyl((0, 0, .18), .14, 1.5, V('7C5026', '5A3818', 9, .95, 1.0), bev=.05, rot=(0, math.pi / 2, 0))
    c = (0, 0, .82)
    ball(c, (.52, .42, .62), brun); plumes(c, (.52, .42, .62), [brun, V('AE7E4E', '8A5C36', 14)], 430, .095, [((0, -.4, 1.08), .34)])
    ball((0, -.3, .66), (.34, .16, .34), clair); plumes((0, -.3, .66), (.34, .17, .34), [clair], 130, .07)
    for s in (-1, 1):
        ball((s * .19, -.36, 1.1), (.2, .08, .2), clair)
        cyl((s * .33, -.04, 1.5), .11, .3, brun, r2=.004, bev=.03, rot=(0, s * .55, 0))
        ball((s * .52, .02, .72), (.12, .24, .36), V('74492A', '5A3818', 10), rot=(0, s * -.18, 0))
        for k in range(3): tube([(s * .17 + (k - 1) * .05, -.2, .36), (s * .17 + (k - 1) * .07, -.33, .24)], [.03, .015], bec)
    yeux(0, -.43, 1.12, dx=.19, r=.095)
    cyl((0, -.48, .98), .065, .14, bec, r2=.004, bev=.01, rot=(2.4, 0, 0))
    leafshape((.6, -.1, .35), .16, M('D9662A'), (.6, .4, .2))

def tonneau(d):
    bois = V('B07A42', '8A5A2A', 7); fer = V('5E5A55', '45423E', 20, .45)
    cyl((0, 0, .26), .46, .52, bois, r2=.54, bev=.03); cyl((0, 0, .78), .54, .52, bois, r2=.46, bev=.03)
    for z, r in ((.08, .47), (.35, .53), (.7, .53), (.96, .47)): torus((0, 0, z), r, .032, fer)
    for i in range(22):
        a = i / 22 * TAU; tube([(.46 * math.cos(a), .46 * math.sin(a), .02), (.545 * math.cos(a), .545 * math.sin(a), .52), (.46 * math.cos(a), .46 * math.sin(a), 1.02)], .006, V('6E451F', '5A3818', 30))
    cyl((0, -.55, .4), .06, .16, fer, rot=(math.pi / 2, 0, 0))
    pomme = V('C9443A', 'E0742E', 7, .35, .2)
    for x, y in ((-.18, -.05), (.18, .0), (0, .18), (0, -.16), (.0, .02)):
        z = 1.16 if (x, y) != (.0, .02) else 1.34
        ball((x, y, z), .16, pomme); tube([(x, y, z + .14), (x + .03, y, z + .24)], .012, M('6E451F'))
    for i in range(5): leafshape((random.uniform(-.75, .75), -.6, .04), .17, M(random.choice(['D9662A', 'E0A93C'])), (0, 0, random.uniform(0, TAU)))

def lanterne_citrouille(d):
    o = V('F08A24', 'D96C10', 7, .55)
    for i in range(10):
        a = i / 10 * TAU
        ball((.22 * math.cos(a), .2 * math.sin(a), .48), (.36, .36, .46), o)
    tube([(0, 0, .88), (.05, 0, 1.06), (.18, 0, 1.12)], [.075, .055, .035], V('6F7A2E', '4E5A1E', 20))
    feu = M('FFD25A', .4, emit=3.5, bump=0)
    for s in (-1, 1): ball((s * .19, -.56, .58), (.085, .05, .095), feu)
    ball((0, -.59, .45), (.045, .03, .04), feu)
    tube([(-.25, -.52, .33), (-.1, -.575, .24), (.1, -.575, .24), (.25, -.52, .33)], [.02, .045, .045, .02], feu)
    leafshape((-.22, 0, .98), .19, V('7FAE45', '5F8A2C', 18), (.4, .2, 2.6)); touffe_herbe(.6, decor=d)

def panier_de_noisettes(d):
    panier(0, 0, .02, .58, '9A6A34')
    for i in range(55):
        a = random.uniform(0, TAU); q = math.sqrt(random.random()) * .45
        x, y = q * math.cos(a), q * math.sin(a); z = .5 + (1 - q / .5) * .2 + random.uniform(-.03, .04)
        ball((x, y, z), (.09, .09, .1), V('B07A42', '8A5A2A', 16, .5)); ball((x, y, z + .07), (.075, .075, .045), V('D9B877', 'B89456', 30))
    for x, y in ((-.65, -.35), (.55, -.5), (.72, -.2)):
        ball((x, y, .09), (.09, .09, .1), V('B07A42', '8A5A2A', 16, .5)); ball((x, y, .17), (.08, .08, .05), V('8A6A32', '6B4E22', 30))
    for s in (-1, 1): leafshape((s * .6, .05, .42), .24, M('D9662A' if s > 0 else 'E0A93C'), (.9, -s * .4, 0 if s > 0 else math.pi))

def brouette_de_courges(d):
    bois = V('B07A42', '8A5A2A', 8); fer = V('5E5A55', '45423E', 20, .5)
    box((0, 0, .6), (1.15, .7, .1), bois, .03)
    for y in (-.36, .36): box((0, y, .78), (1.22, .1, .32), bois, .04)
    for x in (-.6, .6): box((x, 0, .78), (.1, .68, .32), bois, .04)
    torus((-.66, -.02, .3), .23, .075, fer, rot=(math.pi / 2, 0, 0)); ball((-.66, -.02, .3), .09, bois)
    for y in (-.3, .3):
        tube([(-.66, y * .5, .3), (-.2, y, .58), (1.15, y, .8)], .045, bois); tube([(.45, y, .6), (.55, y, .04)], .05, bois)
    for x, y, z, r, col in ((-.28, 0, 1.05, .3, 'F08A24'), (.24, .05, 1.0, .26, 'E8C05A'), (.0, -.12, 1.32, .2, '8FA04A'), (.4, -.16, .98, .17, 'F08A24')):
        for i in range(8):
            a = i / 8 * TAU
            ball((x + r * .4 * math.cos(a), y + r * .4 * math.sin(a), z), (r * .65, r * .65, r * .8), V(col, 'D9B070', 5, .55))
        tube([(x, y, z + r * .7), (x + .06, y, z + r * 1.1)], .035, M('6F7A2E'))

def feuilles_qui_volent(d):
    for i in range(22):
        a = i * .75; q = .15 + i * .035
        leafshape((q * math.cos(a), random.uniform(-.1, .1), .15 + i * .085), random.uniform(.15, .23), V(*random.choice([('D9662A', 'B84A18'), ('C9443A', 'A02E28'), ('E0A93C', 'C08418')]), 12), (random.uniform(.6, 1.6), random.uniform(-.8, .8), random.uniform(0, TAU)))

# ---------------------------------------------------------------- hiver
def _neige(r=.8): lump((0, 0, .0), (r, r * .75, .1), V('F8FBFF', 'E3ECF7', 6, .6, .8), amp=.2)

def _ours(x, s, d, petit=False):
    blanc = V('F7F4EC', 'E6E0D2', 7); clair = V('FFFFFF', 'F2EEE4', 14)
    debut = set(bpy.context.scene.collection.objects)
    animal(blanc, clair, corps=(.62, .52, .56), tete=.42, zt=1.22, n=(2200, 1200), long=.055)
    oreilles(blanc, V('D9CFC0', 'C4B8A6', 20), .31, 1.56, (.13, .09, .13), y=-.04)
    for k in (-1, 1):
        c = (k * .52, -.18, .62)
        ball(c, (.16, .17, .34), blanc, rot=(0, k * -.35, 0)); poils(c, (.16, .17, .3), blanc, 260, .05)
        ball((k * .36, -.46, .13), (.22, .26, .15), blanc); ball((k * .36, -.7, .15), (.12, .05, .09), V('8A8078', '6E655E', 30))
        for i in range(3): ball((k * .36 + (i - 1) * .08, -.68, .27), .032, V('8A8078', '6E655E', 30))
    echarpe(.86, .36, '3E6FA8' if petit else 'C9443A')
    for o in [o for o in bpy.context.scene.collection.objects if o not in debut]:
        o.location = (o.location.x * s + x, o.location.y * s, o.location.z * s)
        o.scale = (o.scale.x * s, o.scale.y * s, o.scale.z * s)

def ours_polaire(d):
    _ours(0, 1.0, d); _neige(1.0)

def ourson_polaire(d):
    _ours(-.1, .68, d, True); _neige(.75)
    ball((.52, -.35, .2), .17, V('C9443A', 'A83028', 30)); torus((.52, -.35, .2), .17, .018, M('FFF4E6'), rot=(.6, .4, 0))

def renne(d):
    brun = V('A9743C', '865826', 8); clair = V('F6E6CC', 'E8D0A8', 14); bois = V('8A6438', '6B4A24', 20, .8)
    animal(brun, clair, corps=(.5, .44, .52), tete=.37, zt=1.22)
    ball((0, -.48, 1.15), .085, V('E0453A', 'C4302C', 30, .25))
    for s in (-1, 1):
        ball((s * .42, -.02, 1.34), (.17, .06, .09), brun, rot=(0, s * -.4, 0))
        tube([(s * .17, 0, 1.52), (s * .3, 0, 1.85), (s * .55, 0, 2.06)], [.06, .045, .025], bois)
        tube([(s * .27, 0, 1.76), (s * .16, 0, 2.05)], [.035, .018], bois); tube([(s * .42, 0, 1.96), (s * .42, 0, 2.22)], [.03, .015], bois)
        tube([(s * .2, -.3, .6), (s * .2, -.42, .1)], [.1, .085], brun)
        ball((s * .2, -.45, .08), (.11, .13, .08), V('4A2F1C', '342012', 30))
    torus((0, -.02, .93), .3, .05, M('3E8A6A', .8, bump=.7)); ball((0, -.36, .9), .075, M('E0A93C', .25))
    _neige()

def phoque(d):
    gris = V('DDE4EC', 'B8C2CE', 7); clair = V('FFFFFF', 'F0F2F6', 14)
    ball((.18, .05, .36), (.72, .44, .36), gris); ball((-.38, -.08, .6), (.4, .36, .38), gris)
    poils((.18, .05, .36), (.72, .44, .36), gris, 1600, .035); poils((-.38, -.08, .6), (.4, .36, .38), gris, 700, .03, sauf=[((-.42, -.43, .62), .24)])
    tube([(.75, .05, .28), (1.0, .05, .36)], [.17, .08], gris)
    for s in (-1, 1):
        ball((1.07, .05 + s * .14, .4), (.16, .13, .05), gris, rot=(0, -.3, s * .5))
        ball((-.42 + s * .09, -.42, .52), (.12, .08, .085), clair)
        for k in (-1, 0, 1): tube([(-.42 + s * .14, -.49, .52 + k * .02), (-.42 + s * .36, -.46, .53 + k * .06)], .004, M('FFFFFF'))
    ball((-.42, -.5, .58), (.05, .035, .035), noir())
    ball((.0, -.42, .16), (.24, .12, .06), gris, rot=(0, .25, -.4))
    yeux(-.42, -.41, .72, dx=.15, r=.055); joues(-.42, -.39, .55, dx=.25)
    _neige(1.0)

def igloo(d):
    n = V('F4F9FF', 'D8E6F6', 5, .55, .8)
    for k in range(5):
        z = .13 + k * .22; R = math.sqrt(max(.05, 1 - (z / 1.16) ** 2))
        m = max(6, int(R * 17))
        for i in range(m):
            a = (i + (k % 2) * .5) / m * TAU
            if k < 3 and abs(math.atan2(math.sin(a + math.pi / 2), math.cos(a + math.pi / 2))) < .45: continue
            box((R * math.cos(a), R * math.sin(a), z), (.17, R * TAU / m * .96, .2), n, .05, rot=(0, 0, a))
    ball((0, 0, 1.15), (.36, .36, .14), n)
    ball((0, -.62, .25), (.34, .3, .4), M('2A3A55', .9))
    for i in range(9):
        a = i / 8 * math.pi
        box((.43 * math.cos(a), -.98, .08 + .5 * math.sin(a)), (.17, .34, .15), n, .05, rot=(0, -a + math.pi / 2, 0))
    ball((0, -.75, .14), .09, M('FFC45E', .4, emit=3, bump=0))
    _neige(1.35)

def chocolat_chaud(d):
    r = V('C9443A', 'B03830', 20, .35, .2)
    cyl((0, 0, .45), .4, .78, r, r2=.48, bev=.08); torus((0, 0, .84), .46, .04, M('FFF4E6', .3))
    tube([(.42, 0, .66), (.74, 0, .62), (.7, 0, .3), (.4, 0, .26)], .06, r)
    cyl((0, 0, .83), .43, .05, V('6B4426', '4A2E18', 15, .3), bev=0)
    for x, y in ((-.16, -.05), (.14, .1), (.08, -.18)): box((x, y, .9), (.18, .18, .14), V('FFF8F0', 'FBD9E0', 12), .06, rot=(.2, .15, random.uniform(0, 3)))
    tube([(.18, .12, .84), (.36, .2, 1.45)], .03, V('A9743C', '7C5026', 30))
    for s in (-.15, .12): tube([(s, -.05, 1.05), (s + .1, -.05, 1.24), (s - .04, -.05, 1.42), (s + .06, -.05, 1.58)], [.022, .03, .022, .004], M('FFFFFF', 1, emit=.4, bump=0, alpha=.7))
    for i in range(5):
        a = i / 5 * TAU; tube([(0, -.46, .45), (.13 * math.cos(a), -.47, .45 + .13 * math.sin(a))], .016, M('FFF4E6'))
    _neige(.75)

def petits_sapins(d):
    for x, y, s in ((-.55, .15, 1.0), (.15, -.1, .74), (.68, .12, .88)):
        cyl((x, y, .14 * s), .09 * s, .28 * s, V('7C5026', '5A3818', 20))
        for k in range(4):
            r, z = (.52 - k * .11) * s, (.4 + k * .27) * s
            cyl((x, y, z), r, .42 * s, V('4F7F5A', '38603F', 9), r2=.03, bev=.06)
            torus((x, y, z - .19 * s), r * .9, .04 * s, V('F8FBFF', 'E3ECF7', 12))
        ball((x, y, 1.48 * s), .06 * s, M('FFE08A', .3, emit=2))
    _neige(1.0)

def flocons(d):
    m = M('FFFFFF', .25, emit=.55, bump=0); bleu = M('CFE6FF', .25, emit=.4, bump=0)
    for x, z, r, col in ((-.5, 1.5, .34, m), (.35, 1.85, .22, bleu), (.5, .95, .3, m), (-.25, .6, .2, bleu), (.1, 1.25, .15, m), (-.7, .95, .13, m)):
        for i in range(6):
            a = i / 6 * TAU; cs, sn = math.cos(a), math.sin(a)
            tube([(x, 0, z), (x + r * cs, 0, z + r * sn)], r * .06, col)
            for s in (-1, 1):
                b = a + s * .75
                tube([(x + r * .58 * cs, 0, z + r * .58 * sn), (x + r * .58 * cs + r * .28 * math.cos(b), 0, z + r * .58 * sn + r * .28 * math.sin(b))], r * .045, col)
        ball((x, 0, z), r * .13, col)

# ---------------------------------------------------------------- japonais
def panda(d):
    blanc = V('FBF8F0', 'EAE5D8', 8); sombre = V('33302E', '201E1D', 12)
    animal(blanc, blanc, corps=(.56, .46, .5), tete=.42, zt=1.16, museau=False, n=(1700, 1000))
    oreilles(sombre, sombre, .33, 1.5, (.14, .1, .14))
    for s in (-1, 1):
        ball((s * .17, -.43, 1.2), (.12, .05, .14), sombre, rot=(0, s * .55, 0))
        ball((s * .165, -.475, 1.215), .05, M('FFFFFF', .25))
        c = (s * .45, -.2, .62); ball(c, (.16, .2, .3), sombre, rot=(0, s * .5, 0)); poils(c, (.16, .2, .28), sombre, 250)
        ball((s * .36, -.4, .15), (.22, .26, .17), sombre); ball((s * .36, -.65, .17), (.1, .04, .08), V('8A8580', '6E6A66', 30))
    yeux(0, -.5, 1.22, dx=.165, r=.035)
    ball((0, -.48, 1.04), (.14, .08, .09), blanc); ball((0, -.56, 1.07), (.055, .035, .038), noir())
    tube([(-.06, -.545, 1.0), (0, -.56, .975), (.06, -.545, 1.0)], .009, noir())
    v = V('8FB04A', '6E8C36', 14, .5)
    tube([(-.25, -.55, .35), (.3, -.52, 1.0)], .055, v)
    for i in range(6): leafshape((.3 + random.uniform(-.12, .16), -.56, 1.02 + random.uniform(-.08, .18)), .16, v, (random.uniform(.4, 1.2), random.uniform(-.6, .6), random.uniform(-1, 1)))
    touffe_herbe(.75, decor=d)

def grenouille(d):
    vert = V('8FC24A', '6AA030', 9, .45); clair = V('E8F4B8', 'D4E894', 14, .5)
    ball((0, 0, .42), (.52, .45, .4), vert); ball((0, -.24, .36), (.36, .24, .28), clair)
    for s in (-1, 1):
        ball((s * .24, -.2, .84), .2, vert); ball((s * .24, -.33, .86), .13, M('FFFFFF', .25))
        ball((s * .46, .02, .2), (.24, .34, .17), vert); tube([(s * .24, -.36, .34), (s * .28, -.52, .08)], [.08, .065], vert)
        for k in (-1, 0, 1): ball((s * .28 + k * .07, -.58, .06), .045, vert)
    yeux(0, -.44, .87, dx=.24, r=.062); joues(0, -.43, .6, dx=.32, r=.065)
    tube([(-.22, -.43, .58), (0, -.475, .5), (.22, -.43, .58)], .012, noir())
    cyl((.0, 0, .03), .82, .05, V('5F9A34', '4A7A28', 10, .6), bev=.02)
    for i in range(5):
        a = i / 5 * TAU; ball((.58 + .1 * math.cos(a), -.35 + .1 * math.sin(a), .12), (.09, .07, .06), M('F6AFC4'))
    ball((.58, -.35, .15), .06, M('FFC62E'))

def grue(d):
    blanc = V('FDFBF6', 'ECE8DE', 10); noir_p = V('33302E', '201E1D', 16); patte = V('6E6258', '50463E', 30)
    for s in (-1, 1):
        tube([(s * .13, 0, .0), (s * .12, 0, .42), (s * .1, .02, .82)], .03, patte)
        for k in (-1, 0, 1): tube([(s * .13, 0, .03), (s * .13 + k * .1, -.16, .02)], .018, patte)
    ball((.08, .05, 1.02), (.52, .34, .32), blanc); plumes((.08, .05, 1.02), (.52, .34, .32), [blanc], 260, .1)
    for i in range(9):
        tube([(.38, .04, 1.08), (.75 + i * .025, .04 + (i - 4) * .04, .95 - i * .03), (.96 + i * .02, .04 + (i - 4) * .055, .72 - i * .025)], [.06, .04, .005], noir_p)
    tube([(-.3, 0, 1.12), (-.52, -.02, 1.4), (-.36, -.03, 1.68), (-.42, -.04, 1.92)], [.13, .085, .075, .085], blanc)
    tube([(-.34, -.06, 1.18), (-.55, -.08, 1.42), (-.42, -.09, 1.66)], [.04, .05, .02], noir_p)
    ball((-.44, -.05, 1.98), (.17, .15, .15), blanc); ball((-.43, -.06, 2.1), (.1, .09, .055), V('E0453A', 'C4302C', 30))
    tube([(-.55, -.07, 1.96), (-.86, -.1, 1.88)], [.045, .006], V('C8A858', 'A8883C', 30))
    yeux(-.47, -.185, 2.0, dx=.05, r=.025)
    touffe_herbe(.55, decor=d)

def carillon(d):
    bois = V('9E3B33', '7C2A24', 10, .5)
    for s in (-1, 1): tube([(s * .62, 0, 0), (s * .58, 0, 2.05)], .055, bois)
    tube([(-.82, 0, 2.06), (0, 0, 2.14), (.82, 0, 2.06)], .065, bois)
    verre = M('BFE6F2', .08, bump=.05, alpha=.75)
    tube([(0, 0, 2.08), (0, 0, 1.75)], .01, M('E9DFC8'))
    ball((0, 0, 1.52), (.28, .28, .27), verre); torus((0, 0, 1.3), .22, .025, M('7FB8E8', .3))
    for i in range(5):
        a = i / 5 * TAU; ball((.27 * math.cos(a), .27 * math.sin(a) - .005, 1.53), (.055, .02, .055), M('F59BB0'))
    tube([(0, 0, 1.45), (0, 0, .95)], .008, M('E9DFC8'))
    box((0, 0, .72), (.22, .02, .46), V('FFF6E6', 'F2E0C0', 10), .008)
    for z in (.82, .68): ball((0, -.02, z), (.04, .008, .04), M('C9443A'))
    for x in (-.35, .35):
        tube([(x, 0, 2.08), (x, 0, 1.5)], .008, M('E9DFC8')); cyl((x, 0, 1.32), .05, .36, V('D9B877', 'B89456', 30, .35))
    touffe_herbe(.7, decor=d)

def lanterne_de_papier(d):
    bois = V('5A3A28', '3E2718', 12)
    tube([(-.55, 0, 0), (-.55, 0, 1.75), (-.2, 0, 2.05), (.22, 0, 2.0)], [.07, .06, .045, .035], bois)
    feu = M('FFD9A0', .6, emit=1.6, bump=.4)
    ball((.22, 0, 1.38), (.4, .4, .46), feu)
    for i in range(7):
        z = -.36 + i * .12
        torus((.22, 0, 1.38 + z), .4 * math.sqrt(max(.05, 1 - (z / .46) ** 2)) + .004, .008, M('E8A860', .6))
    for z in (1.86, .9): cyl((.22, 0, z), .18, .09, V('9E3B33', '7C2A24', 16))
    tube([(.22, 0, 1.98), (.22, 0, 1.9)], .012, bois); tube([(.22, 0, .85), (.22, 0, .6)], [.05, .005], M('C9443A'))
    for i in range(5):
        a = i / 5 * TAU; ball((.22 + .09 * math.cos(a), -.41, 1.4 + .09 * math.sin(a)), (.075, .02, .075), M('F08AA6', .6, emit=.3))
    lump((-.55, 0, .06), (.3, .28, .12), V('B8AD9C', '948A7C', 12), amp=.2); touffe_herbe(.6, decor=d)

def service_a_the(d):
    c = V('E8F0E8', 'C8DCD0', 9, .25, .15); n = V('5A3A28', '3E2718', 10)
    box((0, 0, .08), (1.65, .95, .1), n, .04)
    ball((-.25, .05, .48), (.4, .4, .34), c); cyl((-.25, .05, .81), .16, .07, c); ball((-.25, .05, .89), .065, V('9E3B33', '7C2A24', 30))
    tube([(-.6, .05, .45), (-.82, .05, .6), (-.9, .05, .76)], [.085, .055, .04], c)
    tube([(.06, .05, .7), (.0, .05, .98), (-.5, .05, .98), (-.56, .05, .68)], .025, n)
    for x, y in ((.35, -.18), (.62, .18)):
        cyl((x, y, .25), .11, .22, c, r2=.15, bev=.03); cyl((x, y, .355), .13, .02, V('A8C24A', '8AA430', 20, .2), bev=0)
        tube([(x, y - .02, .45), (x + .06, y, .6), (x - .01, y, .74)], [.012, .018, .002], M('FFFFFF', 1, emit=.4, bump=0, alpha=.6))
    for x, col in ((.28, 'F6AFC4'), (.48, 'FFF4E6'), (.68, '9BB84A')): ball((x, -.3, .2), .085, V(col, col, 20, .6))
    tube([(.2, -.3, .2), (.8, -.3, .2)], .012, M('D9B877'))

def chat_porte_bonheur(d):
    blanc = V('FFF9EE', 'F2E8D6', 9, .35, .25); roux = V('F0A04A', 'D9822A', 10, .4); rouge = V('C9443A', 'A83028', 20, .4)
    box((0, 0, .09), (1.15, .85, .16), rouge, .07)
    ball((0, .05, .55), (.48, .4, .46), blanc); ball((0, -.04, 1.16), (.42, .38, .38), blanc)
    oreilles(blanc, V('F4B3A6', 'E99B92', 30), .28, 1.5, (.14, .09, .17))
    ball((.3, .02, 1.36), (.18, .24, .16), roux); ball((-.32, .1, .6), (.2, .22, .26), roux)
    tube([(.34, -.15, .72), (.55, -.22, 1.0), (.52, -.28, 1.38)], [.13, .11, .13], blanc)
    for k in (-1, 0, 1): tube([(.52 + k * .055, -.41, 1.42), (.52 + k * .055, -.4, 1.34)], .007, roux)
    ball((-.22, -.36, .34), (.15, .17, .12), blanc); ball((.2, -.36, .34), (.15, .17, .12), blanc)
    torus((0, -.04, .86), .31, .05, rouge); ball((0, -.38, .8), .11, M('E0A93C', .22))
    ball((-.18, -.37, .58), (.18, .06, .24), M('E0A93C', .25))
    yeux(0, -.4, 1.2, dx=.15, r=.05); joues(0, -.38, 1.06, dx=.26)
    ball((0, -.42, 1.09), (.035, .025, .024), M('E58C86', .4))
    for s in (-1, 1):
        tube([(0, -.425, 1.06), (s * .05, -.41, 1.03), (s * .1, -.4, 1.055)], .007, noir())
        for k in (-1, 1): tube([(s * .2, -.38, 1.08 + k * .02), (s * .44, -.3, 1.09 + k * .06)], .005, M('8A6A4A'))

def cerisier_japonais(d):
    bois = V('6B4426', '4A2E18', 9, .95, 1.0)
    tube([(0, 0, 0), (-.12, 0, .6), (.05, 0, 1.15), (-.05, 0, 1.6)], [.19, .13, .1, .06], bois)
    for a, b in (((-.05, .7), (-.75, 1.5)), ((.02, 1.0), (.8, 1.6)), ((0, 1.35), (-.35, 2.15)), ((0, 1.35), (.4, 2.2))):
        tube([(a[0], 0, a[1]), ((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2 + .1), (b[0], 0, b[1])], [.07, .05, .025], bois)
    fleurs = blossom(V('F8B8CC', 'FCD6E2', 14), M('F2C04A'), n=16, r=.3)
    for x, z, n in ((-.8, 1.55, 6), (.85, 1.65, 6), (-.38, 2.2, 7), (.42, 2.25, 7), (0, 1.85, 8)):
        for i in range(n): inst(fleurs, (x + random.uniform(-.26, .26), random.uniform(-.25, .1), z + random.uniform(-.2, .2)), s=random.uniform(.7, 1.0), rz=random.uniform(-.4, .4))
    for i in range(26): ball((random.uniform(-.9, .9), random.uniform(-.5, .2), .05), (.055, .04, .012), M('F8B8CC'), rot=(0, 0, random.uniform(0, 3)))

for _d, _f in (
    ('ete', (parasol, hamac, fontaine, arrosoir_fleuri, panier_de_fraises, tortue, coccinelle, papillon_bleu)),
    ('printemps', (lapin, canetons, abeille, cerf_volant, balancoire, nid_d_oeufs, jardiniere)),
    ('automne', (renard, ecureuil, hibou, tonneau, lanterne_citrouille, panier_de_noisettes, brouette_de_courges, feuilles_qui_volent)),
    ('hiver', (ours_polaire, ourson_polaire, renne, phoque, igloo, chocolat_chaud, petits_sapins, flocons)),
    ('japonais', (panda, grenouille, grue, carillon, lanterne_de_papier, service_a_the, chat_porte_bonheur, cerisier_japonais)),
):
    for f in _f: OBJETS[_d][f.__name__.replace('_d_', '-d-').replace('_', '-')] = f

def mouton(d):
    laine = V('FFF8EC', 'EFE4D0', 12); peau = V('8A6E5A', '6E5444', 14)
    animal(peau, V('F2D8C4', 'E4C2AA', 20), corps=(.46, .4, .46), tete=.31, zt=1.08, n=(1, 500))
    for c, s, n in (((0, .1, .52), (.54, .42, .46), 90), ((0, .0, 1.38), (.26, .22, .14), 30)):
        for p, nm in _surface(c, s, n):
            ball(tuple(p), random.uniform(.085, .12), laine)
    oreilles(peau, V('F4B3A6', 'E99B92', 30), .36, 1.14, (.16, .07, .08))
    _pattes(peau, ((-.22, -.38), (.22, -.38)), (.11, .14, .1))
    fleur(.5, -.45, .2, 'F59BB0', r=.08); touffe_herbe(.65, decor=d)
OBJETS['printemps']['mouton'] = mouton

# Ceux qui clignent des yeux : on rend une seconde image, les yeux fermés.
CLIGNENT = {'mouton', 'herisson', 'pingouin', 'oisillon-nid', 'ver-de-terre', 'tortue', 'lapin', 'canetons', 'abeille', 'grenouille', 'renard', 'ecureuil', 'hibou',
            'ours-polaire', 'ourson-polaire', 'renne', 'phoque', 'panda', 'chat-porte-bonheur'}
