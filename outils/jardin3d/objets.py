NOIR = '2B2118'
def noir(): return M(NOIR, .35, bump=0)
def rose_joue(): return M('F49A86', .7)

def yeux(x, y, z, dx=.13, r=.045):
    for s in (-1, 1):
        ball((x + s * dx, y, z), r, noir())
        ball((x + s * dx - r * .3, y - r * .85, z + r * .35), r * .28, M('FFFFFF', .2, emit=.6, bump=0))

def yeux_fermes(x, y, z, dx=.12, w=.07):
    for s in (-1, 1):
        c = x + s * dx
        tube([(c - w, y, z + .015), (c, y - .012, z - .02), (c + w, y, z + .015)], .012, noir())

def joues(x, y, z, dx=.22, r=.055):
    for s in (-1, 1): ball((x + s * dx, y, z), (r, r * .3, r * .7), rose_joue())

def echarpe(z, R, col='C9443A', x=0, y=0):
    m = M(col, .8, bump=.7)
    torus((x, y, z), R, .075, m)
    tube([(x + R * .5, y - R * .85, z), (x + R * .65, y - R * 1.05, z - .2), (x + R * .6, y - R, z - .4)], [.08, .075, .07], m)

def touffe_herbe(r=.35, n=26, col='6F9A2E', decor=None):
    if decor == 'hiver':
        lump((0, 0, 0), (r * 1.2, r, .09), M('F4F8FF', .55), sub=4); return
    cols = {'automne': 'A39236', 'printemps': '93C255'}
    m = M(cols.get(decor, col))
    lump((0, 0, 0), (r, r * .8, .07), m)
    for i in range(n):
        a = random.uniform(0, TAU); d = random.uniform(.3, 1) * r
        x, y = d * math.cos(a), d * math.sin(a) * .8
        tube([(x, y, 0), (x * 1.12, y * 1.12, .1), (x * 1.3, y * 1.3, .15)], [.028, .02, .008], m, res=4)

# ------------------------------------------------ habitants
def oisillon_nid(decor):
    brins = [M(c, .9, bump=.8) for c in ('8A5A2E', '6E451F', 'A9743C', '5A3818')]
    lump((0, 0, .16), (.62, .62, .2), brins[1], amp=.1)
    for i in range(170):
        z = random.uniform(.05, .46)
        R = .5 + .22 * math.sin(min(z / .46, 1) * 2.2) + random.uniform(-.06, .05)
        a0 = random.uniform(0, TAU); da = random.uniform(.6, 1.5)
        pts = []
        for k in range(3):
            a = a0 + da * k / 2
            pts.append((R * math.cos(a), R * math.sin(a), z + random.uniform(-.07, .07)))
        tube(pts, [.024, .022, .012], random.choice(brins), res=6)
    jaune = M('FFD23F', .75, bump=.45)
    ball((0, .02, .58), (.42, .4, .4), jaune)
    ball((0, -.04, 1.04), (.36, .34, .34), jaune)
    for k, dx in enumerate((-.05, .02, .09)):
        tube([(dx * .5, 0, 1.34), (dx, -.02, 1.45), (dx * 1.8, -.04, 1.5 - k * .01)], [.04, .028, .01], jaune)
    for s in (-1, 1): ball((s * .39, 0, .66), (.1, .2, .22), jaune, rot=(0, s * -.35, 0))
    orange = M('F2932B', .55)
    ball((0, -.38, .99), (.09, .09, .045), orange); ball((0, -.36, .94), (.065, .065, .03), orange)
    yeux(0, -.345, 1.1, dx=.135, r=.047); joues(0, -.335, .99, dx=.22)
    if decor == 'hiver': echarpe(.8, .31)
    if decor == 'printemps':
        for i in range(5):
            a = i / 5 * TAU
            ball((.18 + .06 * math.cos(a), -.2, 1.34 + .06 * math.sin(a)), (.05, .03, .05), M('F7B7CB'))
        ball((.18, -.23, 1.34), .035, M('F4C430'))
    if decor == 'japonais':
        cyl((0, 0, 1.4), .34, .14, M('D9B877', .85, bump=.8), r2=.02, bev=.02)
    if decor == 'automne': leafshape((.14, -.14, 1.38), .2, M('D9662A'), (.4, -.4, .6))

def un_chat(cx, cy, col, rayure, flip=1, decor=None):
    m = M(col, .8, bump=.5); clair = M('FFF4E6', .8); r = M(rayure, .8)
    ball((cx, cy, .36), (.62, .5, .38), m)
    ball((cx + .28 * flip, cy + .03, .42), (.42, .45, .38), m)
    hx, hy, hz = cx - .34 * flip, cy - .28, .38
    ball((hx, hy, hz), (.34, .3, .28), m)
    for s in (-1, 1):
        cyl((hx + s * .2, hy + .02, hz + .29), .12, .2, m, r2=.012, bev=.035, rot=(0, s * .38, 0))
        cyl((hx + s * .195, hy - .045, hz + .27), .065, .13, M('F4B3A6'), r2=.008, bev=.015, rot=(0, s * .38, 0))
    ball((hx, hy - .27, hz - .08), (.14, .08, .09), clair)
    ball((hx, hy - .355, hz - .04), (.035, .025, .025), M('E58C86', .5))
    yeux_fermes(hx, hy - .29, hz + .05, dx=.125)
    for s in (-1, 1):
        for k in (-1, 1):
            tube([(hx + s * .12, hy - .33, hz - .08 + k * .015), (hx + s * .32, hy - .31, hz - .08 + k * .05)], .005, clair)
    for k in range(3):
        tube([(hx + (k - 1) * .09, hy - .2, hz + .215), (hx + (k - 1) * .07, hy - .12, hz + .27)], .016, r)
        a = .35 + k * .35
        tube([(cx + (.05 + k * .2) * flip, cy - .3, .66), (cx + (.05 + k * .2) * flip, cy, .755), (cx + (.05 + k * .2) * flip, cy + .28, .68)], .022, r)
    tube([(cx + .62 * flip, cy + .05, .3), (cx + .6 * flip, cy - .38, .17), (cx + .2 * flip, cy - .55, .11), (cx - .14 * flip, cy - .56, .11)],
         [.13, .125, .11, .09], m)
    for s in (0, 1): ball((hx + (.14 + s * .2) * flip, hy - .2, .1), (.11, .14, .085), m)
    if decor == 'hiver': echarpe(.22, .27, '3E6FA8' if flip < 0 else 'C9443A', hx + .04 * flip, hy + .06)

def chats(decor):
    un_chat(.55, .55, '8E9BAE', '6E7A8F', flip=-1, decor=decor)
    un_chat(-.3, -.15, 'F6E3C2', 'E3BE8C', flip=1, decor=decor)

def ver_de_terre(decor):
    terre = M('6B4426', .95, bump=1.0)
    lump((0, 0, .03), (.62, .5, .17), terre, amp=.18, freq=3)
    for i in range(130):
        a = random.uniform(0, TAU); d = random.uniform(.15, .75)
        lump((d * math.cos(a), d * math.sin(a) * .75, max(.02, .17 - d * .2)), random.uniform(.03, .08), terre, amp=.3, sub=2)
    peau = M('F2A99A', .6, bump=.25)
    tube([(0, .05, .05), (-.04, .02, .4), (0, -.02, .66), (.03, -.04, .86)], [.19, .19, .185, .19], peau, res=20)
    ball((.03, -.04, .9), (.21, .2, .21), peau)
    for z in (.25, .36, .47): torus((-.03, .01, z), .188, .012, M('E08F80', .6))
    yeux(.03, -.232, .95, dx=.08, r=.03); joues(.03, -.215, .87, dx=.13, r=.04)
    tube([(-.03, -.245, .87), (.03, -.252, .84), (.09, -.245, .87)], .009, noir())
    if decor == 'hiver':
        ball((.03, -.03, 1.08), (.2, .19, .12), M('C9443A', .85, bump=.8)); ball((.03, -.03, 1.21), .07, M('FFFFFF', .9))
        torus((.03, -.04, 1.05), .18, .035, M('FFFFFF', .9, bump=.8)); echarpe(.72, .19, '3E8A6A', 0, -.02)

RESIDENTS = {'oisillon-nid': oisillon_nid, 'chats': chats, 'ver-de-terre': ver_de_terre}

# ------------------------------------------------ rose (tous les decors)
def rose_blanche(decor):
    touffe_herbe(.34, decor=decor)
    vert = M('4F7F2E'); blanc = M('FFF9EE', .6, emit=.12, bump=.2)
    tube([(0, 0, 0), (.04, 0, .45), (0, 0, .92)], [.035, .03, .028], vert)
    for s, z in ((-1, .38), (1, .55)):
        leafshape((s * .2, -.02, z), .2, M('7FAE45'), (.5, -s * .35, 0 if s > 0 else math.pi))
    ball((0, 0, .93), (.09, .09, .08), vert)
    for i in range(5): leafshape((.1 * math.cos(i * 1.26), .1 * math.sin(i * 1.26), .93), .11, vert, (0, .25, i * 1.26))
    ball((0, 0, 1.08), (.11, .11, .14), blanc)
    for n, R, z, sz, tilt in ((3, .09, 1.12, (.12, .045, .13), .15), (5, .17, 1.08, (.16, .05, .14), .42), (6, .25, 1.02, (.17, .05, .13), .85)):
        off = random.uniform(0, TAU)
        for i in range(n):
            a = i / n * TAU + off
            ball((R * math.cos(a), R * math.sin(a), z), sz, blanc, rot=(tilt, 0, a + math.pi / 2))

# ------------------------------------------------ briques communes
def fleur(x, y, z, col, coeur='F2B02C', r=.07):
    for i in range(6):
        a = i / 6 * TAU
        ball((x + r * math.cos(a), y, z + r * math.sin(a)), (r * .85, r * .45, r * .85), M(col))
    ball((x, y - r * .4, z), r * .55, M(coeur))

def champignon(x, y, h, r, chapeau, pied='FFF1DA', pois=False, visage=False):
    cyl((x, y, h / 2), r * .38, h, M(pied, .8), r2=r * .3, bev=.05)
    ball((x, y, h), (r, r, r * .7), M(chapeau, .65))
    ball((x, y, h - r * .12), (r * .93, r * .93, r * .3), M('EAD3B0', .8))
    if pois:
        for i in range(9):
            a = random.uniform(0, TAU); e = random.uniform(.35, 1.4)
            ball((x + r * math.cos(e) * math.cos(a), y + r * math.cos(e) * math.sin(a), h + r * .7 * math.sin(e)), r * .12, M('FFF6E6'))

def panier(x, y, z, r, col='B98448'):
    m = M(col, .9, bump=.9)
    cyl((x, y, z + r * .38), r * .78, r * .72, m, r2=r, bev=.04)
    for k in range(5): torus((x, y, z + r * (.08 + .165 * k)), r * (.8 + .045 * k), r * .065, m)
    tube([(x - r, y, z + r * .72), (x - r * .6, y, z + r * 1.5), (x, y, z + r * 1.75), (x + r * .6, y, z + r * 1.5), (x + r, y, z + r * .72)], r * .075, m)

def banc_base(bois, coussin, decor):
    b = M(bois, .7, bump=.6)
    for i in range(3): box((0, -.2 + i * .2, .55), (1.7, .17, .09), b, .035)
    for z in (.83, 1.05): box((0, .33, z), (1.7, .09, .17), b, .035)
    for s in (-1, 1):
        box((s * .76, -.22, .27), (.13, .13, .55), b); box((s * .76, .34, .6), (.13, .13, 1.22), b)
        box((s * .84, .04, .8), (.15, .66, .09), b, .04); box((s * .84, -.24, .68), (.1, .1, .2), b)
    box((-.34, -.02, .66), (.62, .52, .15), M(coussin, .95, bump=1.0), .07)

# ------------------------------------------------ ete
def banc(d): banc_base('D9A86A', '9DB586', d)

def lanterne(d, metal='7FA080', verre='FFC45E'):
    m = M(metal, .5); feu = M(verre, .4, emit=2.2, bump=0)
    cyl((0, 0, .07), .36, .13, m)
    box((0, 0, .46), (.34, .34, .6), feu, .12)
    for x in (-.21, .21):
        for y in (-.21, .21): tube([(x, y, .12), (x, y, .82)], .035, m)
    for z in (.14, .8): box((0, 0, z), (.52, .52, .08), m, .03)
    cyl((0, 0, .97), .42, .26, m, r2=.08, bev=.06, seg=4, rot=(0, 0, math.pi / 4))
    ball((0, 0, 1.14), .07, m); torus((0, 0, 1.27), .1, .022, m, rot=(math.pi / 2, 0, 0))

def champignons(d):
    lump((0, 0, .03), (.75, .5, .11), M('6F9A2E', .95, bump=1.0), amp=.22, freq=3)
    champignon(-.05, 0, .68, .38, 'E8B9A0'); champignon(.46, -.12, .4, .25, 'F0CDB0'); champignon(-.46, -.15, .3, .2, 'DFA896')

def bain_oiseaux(d):
    p = M('E6DCC8', .9, bump=.7)
    cyl((0, 0, .08), .42, .16, p, bev=.06); cyl((0, 0, .48), .17, .68, p, r2=.13)
    torus((0, 0, .2), .18, .05, p); torus((0, 0, .8), .16, .05, p)
    cyl((0, 0, .93), .3, .22, p, r2=.68, bev=.06)
    torus((0, 0, 1.06), .64, .085, p)
    cyl((0, 0, 1.045), .62, .04, M('8FCBE0', .12, bump=.12), bev=0)
    leafshape((.2, -.2, 1.09), .17, M('7FAE45'), (0, 0, .7))

def nichoir(d):
    cyl((0, 0, .45), .07, .9, M('A9743C', .9, bump=.8))
    box((0, 0, 1.18), (.66, .56, .62), M('F4C9B8', .75, bump=.5), .09)
    toit = M('8FB8B0', .65)
    for s in (-1, 1): box((s * .22, 0, 1.63), (.56, .72, .11), toit, .05, rot=(0, s * .62, 0))
    cyl((0, -.29, 1.22), .13, .05, M('4A2F1C'), rot=(math.pi / 2, 0, 0))
    torus((0, -.3, 1.22), .14, .028, M('FFF4E6'), rot=(math.pi / 2, 0, 0))
    tube([(0, -.28, 1.0), (0, -.43, 1.0)], .025, M('A9743C'))
    touffe_herbe(.28, decor=d)

def brouette(d):
    bois = M('C08A4E', .75, bump=.7); fer = M('5E5A55', .5)
    box((0, 0, .6), (1.15, .7, .1), bois, .03)
    for y in (-.36, .36): box((0, y, .8), (1.22, .1, .36), bois, .04)
    for x in (-.6, .6): box((x, 0, .8), (.1, .68, .36), bois, .04)
    torus((-.66, -.02, .3), .23, .075, fer, rot=(math.pi / 2, 0, 0)); ball((-.66, -.02, .3), .09, bois)
    for y in (-.3, .3):
        tube([(-.66, y * .5, .3), (-.2, y, .58), (1.15, y, .8)], .045, bois)
        tube([(.45, y, .6), (.55, y, .04)], .05, bois)
    lump((0, 0, .9), (.56, .34, .2), M('5F8A2C'), amp=.3)
    for i in range(44):
        x = random.uniform(-.55, .55); y = random.uniform(-.3, .25)
        fleur(x, y, 1.04 + random.uniform(-.04, .2) - abs(x) * .1, random.choice(['F59BB0', 'FFF6E6', 'B48AD8']), r=.065)

def tournesols(d):
    touffe_herbe(.5, 34, decor=d)
    v = M('5F8A2C'); jaune = M('FFC62E', .65)
    for x, y, h, r in ((0, .1, 1.5, .27), (-.46, -.08, 1.05, .22), (.48, -.05, 1.2, .23)):
        tube([(x * .4, y, 0), (x * .85, y, h * .55), (x, y - .05, h)], [.05, .04, .035], v)
        for s in (-1, 1): leafshape((x * .75 + s * .18, y - .04, h * (.4 if s > 0 else .55)), .19, M('7FAE45'), (.7, -s * .2, 0 if s > 0 else math.pi))
        for i in range(16):
            a = i / 16 * TAU
            ball((x + r * .92 * math.cos(a), y - .08, h + r * .92 * math.sin(a)), (r * .52, .03, r * .17), jaune, rot=(0, -a, 0))
        ball((x, y - .1, h), (r * .66, .09, r * .66), M('6B4020', .95, bump=1.0))
        for i in range(40):
            t = i * 2.4; q = r * .55 * math.sqrt(i / 40)
            ball((x + q * math.cos(t), y - .19 + q * q * .6, h + q * math.sin(t)), r * .06, M('8A5A2E'))

# ------------------------------------------------ printemps
def tulipes(d):
    touffe_herbe(.6, 34, decor=d)
    v = M('5F8A2C')
    for i, (x, y, h) in enumerate(((0, .15, .95), (-.35, 0, .72), (.36, .02, .78), (-.16, -.2, .5), (.18, -.22, .55), (-.55, -.08, .45), (.56, -.1, .42))):
        col = M(['F4698A', 'E5484D', 'FFD23F', 'B57BE0'][i % 4], .6)
        tube([(x * .8, y, 0), (x, y, h)], .03, v)
        ball((x, y, h + .1), (.12, .12, .15), col)
        for k in range(3):
            a = k / 3 * TAU + .5
            ball((x + .065 * math.cos(a), y + .065 * math.sin(a), h + .15), (.075, .075, .14), col)
        leafshape((x + .1, y - .04, h * .4), .26, v, (.3, -1.1, 0))

def panier_pique_nique(d):
    box((0, 0, .03), (1.6, 1.1, .05), M('F4A3A3', .95, bump=.9), .02)
    for i in range(-2, 3): box((i * .32, 0, .062), (.09, 1.1, .012), M('FFF4E6', .95), .004)
    panier(-.15, .08, .05, .46)
    ball((-.3, 0, .52), (.17, .17, .16), M('D9443A', .4)); ball((0, .12, .52), .16, M('8FBF45', .4))
    tube([(-.05, -.08, .48), (.2, -.12, .72), (.34, -.16, .86)], [.11, .1, .08], M('E0A55C', .85, bump=.8))
    cyl((.56, -.22, .17), .13, .24, M('F7F0E2', .4), r2=.15)

def papillons(d):
    touffe_herbe(.45, decor=d)
    for x, y, h in ((-.2, 0, .4), (.22, -.08, .3), (.02, .12, .52)):
        tube([(x, y, 0), (x, y, h)], .02, M('5F8A2C')); fleur(x, y - .02, h, 'FFF6E6', r=.09)
    for x, z, a, b, s in ((-.45, .95, 'F59B3E', 'FFE08A', 1.0), (.42, 1.25, '8FA7E8', 'D9E4FF', .85), (.05, 1.6, 'F7A1C4', 'FFE3EF', .65)):
        ball((x, 0, z), (.035 * s, .035 * s, .17 * s), M(NOIR))
        ball((x, -.01, z + .18 * s), .05 * s, M(NOIR))
        for sx in (-1, 1):
            ball((x + sx * .19 * s, 0, z + .1 * s), (.19 * s, .035, .14 * s), M(a, .55), rot=(0, -sx * .5, 0))
            ball((x + sx * .14 * s, 0, z - .1 * s), (.13 * s, .035, .11 * s), M(a, .55), rot=(0, sx * .4, 0))
            ball((x + sx * .22 * s, -.035, z + .12 * s), (.07 * s, .015, .055 * s), M(b))
            tube([(x, 0, z + .2 * s), (x + sx * .09 * s, -.02, z + .36 * s)], .008, M(NOIR)); ball((x + sx * .09 * s, -.02, z + .36 * s), .018 * s, M(NOIR))

def pont(col, rambarde, decor, eau=True):
    if eau:
        lump((0, 0, .02), (.62, .95, .05), M('8FCBE0', .1, bump=.15), amp=.15)
        for i in range(14):
            x = random.choice((-1, 1)) * random.uniform(.5, .72); y = random.uniform(-.75, .75)
            lump((x, y, .05), random.uniform(.07, .14), M('C9BBA0', .9), sub=3)
    b = M(col, .65, bump=.6); r = M(rambarde, .6)
    def z(x): return .12 + .42 * (1 - (x / 1.0) ** 2)
    n = 13
    for i in range(n):
        x = -1 + 2 * i / (n - 1)
        box((x, 0, z(x)), (.165, .82, .1), b, .035, rot=(0, math.atan(.84 * x), 0))
    for y in (-.42, .42):
        tube([(x, y, z(x) + .38) for x in (-1, -.5, 0, .5, 1)], .05, r)
        for x in (-1, -.5, 0, .5, 1):
            tube([(x, y, z(x) - .05), (x, y, z(x) + .38)], .045, r); ball((x, y, z(x) + .44), .065, r)

def petit_pont(d): pont('D9A86A', 'F4E3C8', d)

def canard(x, y, z, s, col='FFF4E0'):
    m = M(col, .7)
    ball((x, y, z + .14 * s), (.24 * s, .18 * s, .16 * s), m)
    ball((x - .14 * s, y - .06 * s, z + .36 * s), .13 * s, m)
    ball((x + .22 * s, y, z + .2 * s), (.09 * s, .09 * s, .07 * s), m, rot=(0, -.5, 0))
    ball((x - .2 * s, y - .17 * s, z + .33 * s), (.08 * s, .07 * s, .033 * s), M('F2932B', .5))
    for dx in (-.19, -.08): ball((x + dx * s, y - .175 * s, z + .4 * s), .022 * s, noir())

def mare_aux_canards(d):
    lump((0, 0, .03), (.95, .7, .07), M('8FCBE0', .08, bump=.15), amp=.14)
    for i in range(30):
        a = i / 30 * TAU
        lump((.95 * math.cos(a), .7 * math.sin(a), .07), random.uniform(.08, .15), M(random.choice(['C9BBA0', 'B8AC96', 'DDD0B8']), .9), sub=3)
    canard(-.25, 0, .06, 1.25); canard(.35, -.2, .07, .75, 'FFD85A')
    cyl((.3, .3, .105), .2, .02, M('6F9A2E')); fleur(.3, .28, .17, 'F7A1C4', r=.055)

def cerisier_en_pot(d):
    cyl((0, 0, .26), .27, .5, M('C9774A', .75, bump=.6), r2=.37); torus((0, 0, .52), .37, .055, M('C9774A', .75))
    lump((0, 0, .5), (.32, .32, .07), M('5A3A22', .95, bump=1))
    b = M('7A5238', .9, bump=.8)
    tube([(0, 0, .5), (.08, 0, .85), (-.04, 0, 1.2), (0, 0, 1.45)], [.085, .065, .05, .03], b)
    tube([(.06, 0, .85), (.32, 0, 1.15), (.45, 0, 1.3)], [.045, .03, .018], b)
    tube([(0, 0, 1.1), (-.34, 0, 1.35), (-.46, 0, 1.45)], [.04, .026, .015], b)
    for cx, cz, r, n in ((0, 1.6, .4, 45), (.44, 1.36, .24, 18), (-.45, 1.5, .24, 18)):
        lump((cx, .08, cz), r * .7, M('F9C9D8', .8), amp=.25)
        for i in range(n):
            v = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized() * r
            fleur(cx + v.x, v.y, cz + v.z, random.choice(['FBD3E0', 'F6AFC4', 'FFF2F6']), r=.05)

def ruche(d):
    paille = M('E8B54A', .85, bump=.9)
    cyl((0, 0, .09), .56, .12, M('A9743C', .9))
    for i, R in enumerate((.42, .5, .49, .43, .33, .2)):
        torus((0, 0, .24 + i * .15), R * .82, .115, paille)
        cyl((0, 0, .24 + i * .15), R * .82, .16, paille)
    ball((0, 0, 1.12), (.14, .14, .09), paille)
    ball((0, -.5, .36), (.12, .07, .14), M('4A2F1C'))
    for x, y, z in ((-.65, -.2, .9), (.62, -.25, .65), (.45, -.3, 1.25)):
        ball((x, y, z), (.1, .075, .075), M('FFC62E', .5))
        for dx in (-.025, .035): torus((x + dx, y, z), .072, .014, M(NOIR), rot=(0, math.pi / 2, 0))
        ball((x - .1, y - .02, z + .01), .058, M(NOIR))
        for k in (-1, 1): ball((x + .02, y + k * .03, z + .1), (.055, .035, .065), M('EAF6FF', .2, alpha=.75), rot=(0, k * .35, 0))

# ------------------------------------------------ automne
def citrouille(x, y, r, col):
    for i in range(10):
        a = i / 10 * TAU
        ball((x + r * .45 * math.cos(a), y + r * .45 * math.sin(a), r * .68), (r * .62, r * .34, r * .68), M(col, .6), rot=(0, 0, a))
    tube([(x, y, r * 1.25), (x + r * .06, y, r * 1.5), (x + r * .2, y, r * 1.62)], [r * .13, r * .09, r * .07], M('6E7A2E'))

def citrouilles(d):
    citrouille(-.18, .1, .5, 'F08A24'); citrouille(.55, -.1, .32, 'F5B041'); citrouille(-.62, -.28, .24, 'F7E6C4')
    leafshape((.12, -.38, .08), .22, M('7E8C2E'), (.2, 0, .5))

def tas_de_feuilles(d):
    lump((0, 0, .1), (.65, .55, .26), M('B9662A', .9), amp=.25)
    cols = [M(c, .75) for c in ('E0782A', 'C9492A', 'EBA832', 'A8552A')]
    for i in range(330):
        a = random.uniform(0, TAU); q = math.sqrt(random.random())
        x, y = .82 * q * math.cos(a), .68 * q * math.sin(a)
        z = .5 * (1 - q * q) + random.uniform(.03, .1)
        leafshape((x, y, z), random.uniform(.11, .17), random.choice(cols), (random.uniform(-.6, .6), random.uniform(-.6, .6), random.uniform(0, TAU)))

def herisson(d):
    brun = M('7A5030', .9, bump=.8); creme = M('F2D9B4', .8)
    ball((.08, .05, .4), (.55, .44, .4), brun)
    for i in range(420):
        v = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized()
        if v.z < -.15 or (v.x < -.42 and v.z < .55): continue
        p = Vector((.08 + v.x * .54, .05 + v.y * .43, .4 + v.z * .39))
        e = p + (v + Vector((.45, 0, .1))).normalized() * .19
        tube([tuple(p), tuple(e)], [.032, .004], M(random.choice(['5A3820', '8A5E38', 'A87C50']), .9), res=2)
    ball((-.4, -.08, .34), (.3, .29, .27), creme)
    ball((-.66, -.14, .3), (.14, .12, .11), creme); ball((-.79, -.17, .32), .06, noir())
    yeux(-.5, -.355, .42, dx=.09, r=.038); joues(-.5, -.33, .32, dx=.14, r=.045)
    ball((-.3, -.27, .57), (.09, .05, .1), creme); ball((-.3, -.31, .57), (.055, .025, .065), M('E9A99A'))
    for x in (-.32, .02, .34): ball((x, -.3, .07), (.13, .12, .08), creme)

def panier_de_pommes(d):
    panier(0, 0, 0, .55)
    for x, y, z in ((-.28, -.14, .46), (.06, -.22, .48), (.33, -.08, .45), (-.14, .16, .5), (.2, .18, .52), (.03, -.02, .68)):
        ball((x, y, z), (.19, .19, .17), M(random.choice(['D9342E', 'E85A2C', 'B92A2A']), .35))
        tube([(x, y, z + .15), (x + .03, y, z + .25)], .016, M('5A3818'))
    ball((.68, -.34, .15), (.17, .17, .15), M('E85A2C', .35)); leafshape((.08, -.02, .92), .13, M('7E8C2E'), (0, -.4, .3))

def epouvantail(d):
    bois = M('8A5A2E', .9, bump=.8); paille = M('E8C35A', .9)
    tube([(0, 0, 0), (0, 0, 1.2)], .065, bois); tube([(-.68, 0, 1.08), (.68, 0, 1.08)], .055, bois)
    cyl((0, 0, .85), .36, .62, M('4F7CA8', .9, bump=.9), r2=.2, bev=.1)
    for s in (-1, 1):
        tube([(s * .12, 0, 1.08), (s * .55, 0, 1.08)], [.15, .1], M('C9443A', .9, bump=.9))
        for i in range(16):
            tube([(s * .58, 0, 1.08), (s * random.uniform(.74, .88), random.uniform(-.1, .1), 1.08 + random.uniform(-.17, .1))], [.02, .006], paille, res=2)
    ball((0, 0, 1.45), (.29, .27, .28), M('F2D3A0', .9, bump=1.0))
    yeux(0, -.265, 1.5, dx=.1, r=.038); joues(0, -.245, 1.39, dx=.16)
    tube([(-.09, -.262, 1.38), (0, -.275, 1.34), (.09, -.262, 1.38)], .012, noir())
    ch = M('A9743C', .9, bump=1.0)
    cyl((0, 0, 1.68), .48, .06, ch); cyl((0, 0, 1.85), .26, .32, ch, r2=.17, bev=.1); torus((0, 0, 1.74), .26, .035, M('C9443A'))
    echarpe(1.21, .2, 'E0782A')
    touffe_herbe(.32, decor=d)

def champignons_rouges(d):
    lump((0, 0, .03), (.75, .5, .1), M('8C7B30', .95, bump=1.0), amp=.22, freq=3)
    champignon(0, .02, .72, .4, 'D9342E', pois=True); champignon(.48, -.14, .4, .25, 'E0582A', pois=True); champignon(-.46, -.16, .3, .2, 'D9342E', pois=True)
    for i in range(5): leafshape((random.uniform(-.7, .7), random.uniform(-.45, -.2), .1), .14, M(random.choice(['EBA832', 'C9492A'])), (0, 0, random.uniform(0, TAU)))

def banc_d_automne(d):
    banc_base('A8713F', 'C9642F', d)
    avant = set(TARGET.objects)
    citrouille(.42, -.04, .17, 'F08A24')
    for o in set(TARGET.objects) - avant: o.location.z += .6
    for i in range(16):
        leafshape((random.uniform(-.9, .9), random.uniform(-.5, .3), .05), .15, M(random.choice(['E0782A', 'C9492A', 'EBA832'])), (0, 0, random.uniform(0, TAU)))

# ------------------------------------------------ hiver
def neige(): return M('F4F8FF', .55, bump=.6)

def bonhomme_de_neige(d):
    n = neige()
    ball((0, 0, .46), (.52, .5, .46), n); ball((0, 0, 1.11), (.37, .36, .34), n); ball((0, 0, 1.63), .27, n)
    yeux(0, -.25, 1.7, dx=.095, r=.036); joues(0, -.235, 1.6, dx=.16)
    cyl((0, -.38, 1.62), .055, .25, M('F2842B', .6), r2=.006, rot=(math.pi / 2, 0, 0))
    for i in range(5): ball((-.1 + i * .05, -.252 + .02 * abs(i - 2), 1.53 - .012 * (2 - abs(i - 2)) * 2), .018, noir())
    for z in (1.02, 1.2): ball((0, -.36, z), .042, noir())
    echarpe(1.42, .23)
    for s in (-1, 1):
        b = M('6B4426', .9)
        tube([(s * .3, 0, 1.18), (s * .62, -.05, 1.38), (s * .82, -.05, 1.58)], [.035, .026, .014], b)
        tube([(s * .62, -.05, 1.38), (s * .82, -.05, 1.38)], [.022, .012], b)
    h = M('3E6FA8', .9, bump=.9)
    ball((0, 0, 1.85), (.23, .23, .15), h); torus((0, 0, 1.82), .215, .042, M('FFF4E6', .9)); ball((0, 0, 2.03), .08, M('FFF4E6', .95, bump=1))
    lump((0, 0, .02), (.75, .62, .09), n)

def sapin_decore(d):
    v = M('2F6B4A', .85, bump=1.0)
    cyl((0, 0, .12), .12, .26, M('7A5030', .9))
    for k, (r, z) in enumerate(((.68, .5), (.55, .9), (.42, 1.27), (.28, 1.58))):
        cyl((0, 0, z), r, .55, v, r2=.04, bev=.09)
        for i in range(int(16 * r / .6) + 3):
            a = i / (int(16 * r / .6) + 3) * TAU
            lump((r * .88 * math.cos(a), r * .88 * math.sin(a), z - .23), (.1, .1, .07), v, amp=.3, sub=2)
        for i in range(int(8 * r / .6) + 2):
            a = random.uniform(0, TAU)
            ball((r * .72 * math.cos(a), r * .72 * math.sin(a), z - .1), .06, M(random.choice(['D9342E', 'F2B02C', '4F8FD9', 'FFF4E6']), .25, emit=.25))
    for i in range(12):
        a = i * .7; t = i / 12
        ball((.6 * (1 - t) * math.cos(a), .6 * (1 - t) * math.sin(a) - .05, .42 + t * 1.35), .032, M('FFD27A', .4, emit=4, bump=0))
    et = M('FFD23F', .35, emit=1.6)
    for i in range(5):
        a = i / 5 * TAU + math.pi / 2
        cyl((.09 * math.cos(a), 0, 1.96 + .09 * math.sin(a)), .06, .14, et, r2=.004, rot=(0, math.pi / 2 - a, 0), bev=.01)
    ball((0, 0, 1.96), .09, et)
    lump((0, 0, 0), (.7, .6, .08), neige())

def luge(d):
    b = M('C9854A', .7, bump=.6); r = M('C9443A', .45)
    for y in (-.3, .3):
        tube([(.8, y, .09), (.0, y, .06), (-.6, y, .09), (-.86, y, .24), (-.82, y, .46), (-.66, y, .46)], .05, r)
        for x in (-.4, .5): tube([(x, y, .09), (x, y, .34)], .045, r)
    for i in range(3): box((.08, -.22 + i * .22, .38), (1.36, .19, .08), b, .03)
    tube([(-.78, -.3, .46), (-1.0, 0, .2), (-.78, .3, .46)], .018, M('F2D9A0'))
    box((.24, 0, .52), (.5, .46, .2), M('4F8A6A', .95, bump=1), .09)
    lump((0, 0, -.02), (1.05, .6, .08), neige())

def cadeaux(d):
    for x, y, s, c, ru, a in ((-.3, .1, .68, 'C9443A', 'FFE3A0', .25), (.42, -.08, .48, '3E8A6A', 'FFF4E6', -.3), (-.05, -.42, .3, '4F7CC9', 'F7B7CB', .5)):
        box((x, y, s / 2), (s, s, s), M(c, .55), .06, rot=(0, 0, a))
        m = M(ru, .45)
        box((x, y, s / 2), (s * 1.03, s * .17, s * 1.03), m, .02, rot=(0, 0, a))
        box((x, y, s / 2), (s * .17, s * 1.03, s * 1.03), m, .02, rot=(0, 0, a))
        for k in (-1, 1): torus((x + k * s * .15 * math.cos(a), y + k * s * .15 * math.sin(a), s * 1.09), s * .13, s * .04, m, rot=(math.pi / 2, k * .5, a))
        ball((x, y, s * 1.04), s * .08, m)
    lump((0, 0, -.02), (.9, .7, .08), neige())

def lanterne_rouge(d): lanterne(d, 'B5403A', 'FFC45E'); lump((0, 0, .0), (.55, .45, .08), neige())

def pingouin(d):
    n = M('2E3A4E', .7, bump=.5); b = M('FFF9F0', .8, bump=.5); o = M('F2932B', .55)
    ball((0, 0, .6), (.45, .4, .58), n); ball((0, -.13, .53), (.35, .31, .45), b)
    ball((0, 0, 1.17), .34, n)
    for s in (-1, 1):
        ball((s * .11, -.24, 1.17), (.14, .11, .15), b)
        ball((s * .46, 0, .64), (.09, .17, .32), n, rot=(0, s * -.45, 0))
        ball((s * .18, -.3, .05), (.15, .2, .06), o)
    yeux(0, -.335, 1.21, dx=.1, r=.036); joues(0, -.31, 1.09, dx=.2, r=.05)
    ball((0, -.36, 1.1), (.09, .1, .048), o); echarpe(.9, .31)
    lump((0, 0, -.02), (.6, .5, .07), neige())

def cabane_oiseaux(d):
    nichoir(d)
    n = neige()
    for s in (-1, 1): lump((s * .22, 0, 1.73), (.3, .39, .07), n, amp=.2, rot=(0, s * .62, 0))
    lump((0, 0, 1.85), (.14, .37, .08), n)
    ball((.02, -.5, 1.1), (.11, .1, .1), M('C9443A', .7)); ball((-.06, -.54, 1.19), .075, M('6B4426', .7))
    ball((-.13, -.57, 1.18), (.035, .03, .022), M('F2B02C')); ball((-.08, -.605, 1.21), .014, noir())

# ------------------------------------------------ japonais
def lanterne_de_pierre(d):
    p = M('B9B4A8', .95, bump=1.0); f = M('FFC45E', .4, emit=2.4, bump=0)
    cyl((0, 0, .09), .46, .18, p, seg=6); cyl((0, 0, .5), .18, .66, p, r2=.15, seg=16)
    cyl((0, 0, .9), .3, .14, p, r2=.42, seg=6)
    box((0, 0, 1.14), (.34, .34, .32), f, .04)
    for x in (-.2, .2):
        for y in (-.2, .2): box((x, y, 1.14), (.11, .11, .34), p, .03)
    cyl((0, 0, 1.45), .64, .3, p, r2=.14, seg=6, bev=.07)
    ball((0, 0, 1.68), (.13, .13, .15), p)
    lump((.3, -.3, .14), (.22, .16, .09), M('6F9A2E', 1, bump=1), amp=.3)

def petit_pont_rouge(d): pont('C9503A', 'B93A2E', d)

def bassin_koi(d):
    cyl((0, 0, .03), .98, .06, M('4E9AA8', .06, bump=.12), bev=.02)
    for i in range(28):
        a = i / 28 * TAU
        lump((1.0 * math.cos(a), 1.0 * math.sin(a), .08), random.uniform(.1, .17), M(random.choice(['B9B4A8', 'A29C90', 'CFC9BC']), .95, bump=.9), sub=3)
    def koi(x, y, a, col, tache):
        dx, dy = math.cos(a), math.sin(a)
        ball((x, y, .1), (.27, .11, .07), M(col, .4), rot=(0, 0, a))
        ball((x + dx * .07, y + dy * .07, .15), (.1, .075, .035), M(tache, .4), rot=(0, 0, a))
        for s in (-1, 1): leafshape((x - dx * .31 - dy * s * .05, y - dy * .31 + dx * s * .05, .09), .11, M(col), (0, 0, a + s * .5))
        for s in (-1, 1): ball((x + dx * .2 - dy * s * .06, y + dy * .2 + dx * s * .06, .15), .022, noir())
    koi(-.25, -.22, .6, 'F2842B', 'FFF4E6'); koi(.32, .18, 3.8, 'FFF4E6', 'D9442E'); koi(.3, -.4, 2.3, 'F2B02C', 'F2842B')
    for x, y in ((-.45, .4), (.0, .55)):
        cyl((x, y, .08), .19, .02, M('6F9A2E'))
    fleur(-.45, .36, .17, 'F7A1C4', r=.07)

def bonsai(d):
    box((0, 0, .17), (1.05, .62, .26), M('3E6470', .35), .08)
    for x in (-.4, .4): box((x, 0, .03), (.16, .5, .08), M('3E6470', .35), .02)
    lump((0, 0, .3), (.46, .26, .08), M('5F8A2C', 1, bump=1), amp=.25)
    b = M('6B463A', .95, bump=1.0)
    tube([(-.08, 0, .3), (.14, 0, .55), (-.12, 0, .82), (.06, 0, 1.08), (.2, 0, 1.25)], [.13, .1, .075, .055, .035], b)
    tube([(.1, 0, .58), (.38, 0, .68), (.56, 0, .72)], [.06, .04, .025], b)
    tube([(-.1, 0, .82), (-.36, 0, .92), (-.5, 0, .98)], [.05, .032, .02], b)
    for cx, cz, rx in ((.22, 1.34, .42), (.58, .77, .28), (-.52, 1.03, .3)):
        lump((cx, 0, cz), (rx, rx * .75, rx * .36), M('4F7F2E', .9), amp=.3, freq=2.5)
        for i in range(int(150 * rx)):
            a = random.uniform(0, TAU); q = math.sqrt(random.random())
            x, y = rx * q * math.cos(a), rx * .75 * q * math.sin(a)
            ball((cx + x, y, cz + rx * .36 * math.sqrt(max(0, 1 - q * q)) + .02), .055, M(random.choice(['5F9A34', '7FB548', '4F8A2E']), .85))

def bambous(d):
    v = M('8FB04A', .45); n = M('6E8C36', .6)
    for x, y, h, t in ((-.2, .05, 1.9, -.05), (.14, -.05, 1.55, .08), (.0, .2, 2.2, .02), (.4, .12, 1.15, .1), (-.45, -.08, .95, -.1)):
        tube([(x, y, 0), (x + t, y, h)], .072, v)
        for k in range(1, int(h / .36)):
            torus((x + t * k * .36 / h, y, k * .36), .076, .016, n)
        cyl((x + t, y, h + .06), .055, .03, M('D9E4A0'))
        for i in range(9):
            a = random.uniform(-.5, .5) + (0 if i % 2 else math.pi); z = h - random.uniform(0, .7)
            leafshape((x + t * z / h + .2 * math.cos(a), y - .06, z), .2, M(random.choice(['7FA83C', '96BC4C'])), (random.uniform(.2, .9), .35, a))
    touffe_herbe(.55, 30, decor=d)

def torii(d):
    r = M('C9443A', .55, bump=.4); n = M('3A2E2A', .5)
    for s in (-1, 1):
        cyl((s * .66, 0, .82), .1, 1.64, r, r2=.085)
        cyl((s * .66, 0, .1), .15, .2, n)
    box((0, 0, 1.3), (1.62, .13, .13), r, .03)
    box((0, 0, 1.47), (.13, .13, .24), r, .03)
    tube([(-1.0, 0, 1.76), (-.5, 0, 1.66), (0, 0, 1.64), (.5, 0, 1.66), (1.0, 0, 1.76)], .095, r)
    tube([(-1.08, 0, 1.89), (-.5, 0, 1.78), (0, 0, 1.76), (.5, 0, 1.78), (1.08, 0, 1.89)], .07, n)
    for x, y in ((-.66, -.1), (.66, -.1)): lump((x, y, .02), (.3, .24, .08), M('6F9A2E', 1, bump=1), amp=.3)

def ombrelle(d):
    box((0, 0, .03), (1.5, 1.0, .05), M('B5403A', .95, bump=.9), .02)
    tube([(.3, .15, .02), (.12, .1, .9), (-.06, .06, 1.55)], .032, M('7A5030', .7))
    apex = Vector((-.1, .02, 1.82)); axe = Vector((-.22, -.36, .9)).normalized()
    u = axe.orthogonal().normalized(); w = axe.cross(u)
    N = 16; R = .95; centre = apex - axe * .3
    rim = [centre + (u * math.cos(i / N * TAU) + w * math.sin(i / N * TAU)) * R for i in range(N)]
    for i in range(N):
        bm = bmesh.new(); vs = [bm.verts.new(p) for p in (apex, rim[i], rim[(i + 1) % N])]; bm.faces.new(vs)
        me = mesh_from_bm(bm, 'pan', M('F6AFC4' if i % 2 else 'FBD3E0', .7)); me.polygons[0].use_smooth = False
        o = obj(me, (0, 0, 0)); sm = o.modifiers.new('s', 'SOLIDIFY'); sm.thickness = .025
        tube([tuple(apex), tuple(rim[i])], .014, M('7A5030', .7))
        tube([tuple(rim[i]), tuple(rim[(i + 1) % N])], .018, M('D9708E', .6))
    ball(tuple(apex + axe * .05), .06, M('7A5030'))
    cyl((-.38, -.2, .17), .14, .22, M('E9E2D0', .35), r2=.17); ball((-.38, -.2, .29), (.12, .12, .025), M('9BB84A', .3))
    for x in (.3, .48, .66):
        ball((x, -.22, .12), .085, M(['F6AFC4', 'FFF4E6', '9BB84A'][int((x - .3) / .17)], .6))
    tube([(.2, -.22, .12), (.78, -.22, .12)], .012, M('D9B877'))

def _o(*fs):
    d = {'rose-blanche': rose_blanche}
    for f in fs: d[f.__name__.replace('_d_', '-d-').replace('_', '-')] = f
    return d

OBJETS = {
    'ete': _o(banc, lanterne, champignons, bain_oiseaux, nichoir, brouette, tournesols),
    'printemps': _o(tulipes, panier_pique_nique, papillons, petit_pont, mare_aux_canards, cerisier_en_pot, ruche),
    'automne': _o(citrouilles, tas_de_feuilles, herisson, panier_de_pommes, epouvantail, champignons_rouges, banc_d_automne),
    'hiver': _o(bonhomme_de_neige, sapin_decore, luge, cadeaux, lanterne_rouge, pingouin, cabane_oiseaux),
    'japonais': _o(lanterne_de_pierre, petit_pont_rouge, bassin_koi, bonsai, bambous, torii, ombrelle),
}
