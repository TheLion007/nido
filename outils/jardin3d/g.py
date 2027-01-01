"""Nido : jardins en pate a modeler. Usage : python g.py fond|objets|glb <decor> [--petit] [noms...]"""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, noise

OUT = os.environ.get('NIDO_OUT', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sortie'))
TAU = math.tau

# ---------------------------------------------------------------- matieres
_mats = {}
def lin(h):
    c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c] + [1]

def M(h, rough=.72, emit=0, bump=.35, alpha=1):
    k = (h, rough, emit, bump, alpha)
    if k in _mats: return _mats[k]
    m = bpy.data.materials.new('c' + h); m.use_nodes = True
    nt = m.node_tree; p = nt.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = lin(h)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Alpha'].default_value = alpha
    if emit:
        p.inputs['Emission Color'].default_value = lin(h)
        p.inputs['Emission Strength'].default_value = emit
    if bump:
        tc = nt.nodes.new('ShaderNodeNewGeometry')
        nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 14; nz.inputs['Detail'].default_value = 3
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .06
        nt.links.new(tc.outputs['Position'], nz.inputs['Vector'])
        nt.links.new(nz.outputs['Fac'], bp.inputs['Height'])
        nt.links.new(bp.outputs['Normal'], p.inputs['Normal'])
    _mats[k] = m
    return m

# ---------------------------------------------------------------- formes
TARGET = None  # collection courante
def link(o):
    TARGET.objects.link(o); return o

def mesh_from_bm(bm, name, mat):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth = True
    me.materials.append(mat); return me

_cache = {}
def obj(me, loc, scale=(1, 1, 1), rot=(0, 0, 0)):
    o = bpy.data.objects.new(me.name, me)
    o.location = loc; o.scale = scale; o.rotation_euler = rot
    return link(o)

def ball(loc, s, mat, rot=(0, 0, 0)):
    if isinstance(s, (int, float)): s = (s, s, s)
    big = max(s) > .22
    k = ('ball', mat.name, big)
    if k not in _cache:
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4 if big else 2, radius=1)
        _cache[k] = mesh_from_bm(bm, 'ball', mat)
    return obj(_cache[k], loc, s, rot)

def lump(loc, s, mat, amp=.14, freq=1.6, rot=(0, 0, 0), sub=4):
    """boule bosselee, comme roulee a la main"""
    if isinstance(s, (int, float)): s = (s, s, s)
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    off = Vector((random.random() * 40, random.random() * 40, random.random() * 40))
    for v in bm.verts:
        v.co *= 1 + amp * noise.noise(v.co * freq + off)
    return obj(mesh_from_bm(bm, 'lump', mat), loc, s, rot)

def box(loc, size, mat, bev=.06, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    o = obj(mesh_from_bm(bm, 'box', mat), loc, rot=rot)
    md = o.modifiers.new('b', 'BEVEL'); md.width = min(bev, min(size) * .45); md.segments = 4
    return o

def cyl(loc, r, h, mat, r2=None, bev=.04, rot=(0, 0, 0), seg=32):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    me = mesh_from_bm(bm, 'cyl', mat)
    o = obj(me, loc, rot=rot)
    if bev:
        md = o.modifiers.new('b', 'BEVEL'); md.width = bev; md.segments = 3; md.limit_method = 'ANGLE'
    return o

def tube(pts, radii, mat, res=12):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1
    cu.bevel_resolution = 5; cu.resolution_u = res; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    if isinstance(radii, (int, float)): radii = [radii] * len(pts)
    for p, co, r in zip(sp.bezier_points, pts, radii):
        p.co = co; p.handle_left_type = p.handle_right_type = 'AUTO'; p.radius = r
    cu.materials.append(mat)
    o = bpy.data.objects.new('t', cu); link(o)
    for co, r in ((pts[0], radii[0]), (pts[-1], radii[-1])): ball(co, r, mat)
    return o

def torus(loc, R, r, mat, rot=(0, 0, 0), sz=1.0):
    pts = [(R * math.cos(i / 24 * TAU), R * math.sin(i / 24 * TAU), 0) for i in range(24)]
    cu = bpy.data.curves.new('o', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(23); sp.use_cyclic_u = True
    for p, co in zip(sp.bezier_points, pts):
        p.co = co; p.handle_left_type = p.handle_right_type = 'AUTO'
    cu.materials.append(mat)
    o = bpy.data.objects.new('o', cu); o.location = loc; o.rotation_euler = rot; o.scale = (1, 1, sz)
    return link(o)

def leafshape(loc, s, mat, rot):
    k = ('leaf', mat.name)
    if k not in _cache:
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1)
        for v in bm.verts:
            x = v.co.x
            v.co.y *= .55 * (1 - .5 * abs(x) ** 2)
            v.co.z = v.co.z * .16 + .22 * x * x
        _cache[k] = mesh_from_bm(bm, 'leaf', mat)
    return obj(_cache[k], loc, (s, s, s), rot)

# ---------------------------------------------------------------- prototypes instancies
def proto(fn):
    global TARGET
    old = TARGET; c = bpy.data.collections.new('p'); TARGET = c
    fn(); TARGET = old; return c

def inst(c, loc, rz=None, s=1.0, tilt=0.0):
    e = bpy.data.objects.new('i', None); e.instance_type = 'COLLECTION'; e.instance_collection = c
    e.location = loc; e.scale = (s, s, s)
    e.rotation_euler = (random.uniform(-tilt, tilt), random.uniform(-tilt, tilt), random.uniform(0, TAU) if rz is None else rz)
    return link(e)

def tuft(mat, n=9, h=.17):
    def f():
        for i in range(n):
            a = random.uniform(0, TAU); d = random.uniform(0, .09); hh = h * random.uniform(.6, 1.2)
            x, y = d * math.cos(a), d * math.sin(a)
            tube([(x, y, 0), (x * 1.5, y * 1.5, hh * .6), (x * 2.3, y * 2.3, hh)], [.022, .018, .009], mat, res=4)
    return proto(f)

def clover(mat):
    def f():
        for i in range(10):
            a = random.uniform(0, TAU); d = random.uniform(0, .13)
            ball((d * math.cos(a), d * math.sin(a), .025 + random.random() * .03), (.055, .055, .022), mat,
                 rot=(random.uniform(-.4, .4), random.uniform(-.4, .4), 0))
    return proto(f)

def daisy(petal, heart, stem, h=.28, n=9):
    def f():
        tube([(0, 0, 0), (.015, 0, h * .6), (0, -.02, h)], .013, stem, res=4)
        for i in range(n):
            a = i / n * TAU
            ball((.062 * math.cos(a), -.02 + .062 * math.sin(a), h), (.055, .026, .016), petal, rot=(0, 0, a))
        ball((0, -.02, h + .012), (.036, .036, .025), heart)
        leafshape((.04, 0, h * .3), .06, stem, (0, -.6, 0))
    return proto(f)

def tulip(col, stem, h=.36):
    def f():
        tube([(0, 0, 0), (.02, 0, h * .6), (0, 0, h)], .016, stem, res=4)
        ball((0, 0, h + .05), (.06, .06, .08), col)
        for i in range(3):
            a = i / 3 * TAU
            ball((.032 * math.cos(a), .032 * math.sin(a), h + .075), (.038, .038, .07), col)
        leafshape((.05, 0, h * .35), .13, stem, (0, -1.0, 0))
        leafshape((-.05, 0, h * .3), .11, stem, (0, -2.1, 0))
    return proto(f)

def spike(col, stem, h=.46):
    """lavande, sauge..."""
    def f():
        for k in range(5):
            a = random.uniform(0, TAU); d = random.uniform(.02, .09)
            x, y = d * math.cos(a), d * math.sin(a); hh = h * random.uniform(.7, 1.1)
            tube([(x * .3, y * .3, 0), (x, y, hh * .65), (x * 1.5, y * 1.5, hh)], .008, stem, res=4)
            for j in range(9):
                t = .6 + j * .048
                ball((x * (.4 + 1.1 * t) + random.uniform(-.015, .015), y * (.4 + 1.1 * t), hh * t), .022 - j * .001, col)
    return proto(f)

def pebble(mat, s=1.0):
    def f():
        lump((0, 0, 0), (.36 * s, .28 * s, .07 * s), mat, amp=.16)
    return proto(f)

def leafpad(mat, n=14, r=.34, ls=.15):
    """petite grappe de feuilles pour le feuillage"""
    def f():
        for i in range(n):
            v = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, .7))).normalized() * r * random.uniform(.5, 1)
            leafshape(tuple(v), ls * random.uniform(.8, 1.2), mat,
                      (random.uniform(-.9, .9), random.uniform(-.9, .9), random.uniform(0, TAU)))
    return proto(f)

def blossom(mat, heart, n=12, r=.3):
    def f():
        for i in range(n):
            v = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, .7))).normalized() * r * random.uniform(.6, 1)
            for j in range(5):
                a = j / 5 * TAU
                ball((v.x + .05 * math.cos(a), v.y, v.z + .05 * math.sin(a)), (.047, .025, .047), mat)
            ball((v.x, v.y - .025, v.z), .024, heart)
    return proto(f)

def snowpad(mat):
    def f():
        for i in range(4):
            lump((random.uniform(-.2, .2), random.uniform(-.15, .15), random.uniform(-.04, .06)),
                 (random.uniform(.12, .22), .14, random.uniform(.07, .11)), mat, amp=.18, sub=3)
    return proto(f)

exec(open(os.path.join(os.path.dirname(__file__), 'objets.py')).read())
exec(open(os.path.join(os.path.dirname(__file__), 'fonds.py')).read())

# ---------------------------------------------------------------- scene et rendu
def reset():
    global TARGET
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear(); _cache.clear()
    TARGET = bpy.context.scene.collection

def lights(sky_top, sky_low, sun_col, sun=3.6, amb=.75):
    sc = bpy.context.scene
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree
    bg = nt.nodes['Background']; out = nt.nodes['World Output']
    bg.inputs['Color'].default_value = lin(sky_low); bg.inputs['Strength'].default_value = amb
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    rng = nt.nodes.new('ShaderNodeMapRange'); rng.inputs['From Min'].default_value = 0; rng.inputs['From Max'].default_value = .16
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    mix.inputs['A'].default_value = lin(sky_low); mix.inputs['B'].default_value = lin(sky_top)
    nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], rng.inputs['Value'])
    nt.links.new(rng.outputs['Result'], mix.inputs['Factor'])
    seen = nt.nodes.new('ShaderNodeBackground'); nt.links.new(mix.outputs['Result'], seen.inputs['Color'])
    lp = nt.nodes.new('ShaderNodeLightPath'); ms = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(lp.outputs['Is Camera Ray'], ms.inputs[0]); nt.links.new(bg.outputs[0], ms.inputs[1])
    nt.links.new(seen.outputs[0], ms.inputs[2]); nt.links.new(ms.outputs[0], out.inputs['Surface'])
    for name, col, e, direction, ang in (('soleil', sun_col, sun, (.75, -.35, .62), 6),
                                         ('contre', 'FFD9A0', sun * .45, (.5, .8, .45), 12),
                                         ('debouche', 'FFF1DC', sun * .22, (-.5, -.8, .35), 40)):
        l = bpy.data.lights.new(name, 'SUN'); l.energy = e; l.color = lin(col)[:3]; l.angle = math.radians(ang)
        o = bpy.data.objects.new(name, l); TARGET.objects.link(o)
        o.rotation_euler = Vector(direction).to_track_quat('Z', 'Y').to_euler()

def render(path, w, h, samples, transparent):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.use_denoising = True
    prefs = bpy.context.preferences.addons['cycles'].preferences
    try:
        prefs.compute_device_type = 'OPTIX'; prefs.get_devices()
        for d in prefs.devices: d.use = d.type == 'OPTIX'
        if any(d.use for d in prefs.devices): sc.cycles.device = 'GPU'
    except TypeError:
        pass
    sc.cycles.max_bounces = 4; sc.cycles.transparent_max_bounces = 8
    sc.render.resolution_x = w; sc.render.resolution_y = h
    sc.render.film_transparent = transparent
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA' if transparent else 'RGB'
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.exposure = -.08
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)

def camera(loc, look, lens, ortho=None):
    cam = bpy.data.cameras.new('c'); cam.lens = lens
    if ortho: cam.type = 'ORTHO'; cam.ortho_scale = ortho
    o = bpy.data.objects.new('c', cam); TARGET.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o; return o

def frame_square(elev=20, margin=1.14):
    """cadre tous les objets (y compris courbes) dans un carre"""
    dg = bpy.context.evaluated_depsgraph_get()
    pts = []
    for i in dg.object_instances:
        o = i.object
        if o.type in ('MESH', 'CURVE'):
            pts += [i.matrix_world @ Vector(c) for c in o.bound_box]
    e = math.radians(elev)
    fwd = Vector((0, math.cos(e), -math.sin(e))); right = Vector((1, 0, 0)); up = right.cross(fwd)
    xs = [p.dot(right) for p in pts]; ys = [p.dot(up) for p in pts]; zs = [p.dot(fwd) for p in pts]
    cx = (min(xs) + max(xs)) / 2; cy = (min(ys) + max(ys)) / 2
    size = max(max(xs) - min(xs), max(ys) - min(ys)) * margin
    target = right * cx + up * cy + fwd * ((min(zs) + max(zs)) / 2)
    camera(target - fwd * 30, target, 50, ortho=size * 1.3)
    bpy.context.view_layer.update()

def recadrer():
    """rendu d'essai puis cadrage exact sur la silhouette"""
    cam = bpy.context.scene.camera
    render('/tmp/essai.png', 160, 160, 1, True)
    im = bpy.data.images.load('/tmp/essai.png')
    a = list(im.pixels)[3::4]
    pts = [(i % 160, i // 160) for i, v in enumerate(a) if v > .1]
    bpy.data.images.remove(im)
    x0, x1 = min(p[0] for p in pts), max(p[0] for p in pts) + 1
    y0, y1 = min(p[1] for p in pts), max(p[1] for p in pts) + 1
    s = cam.data.ortho_scale
    m = cam.matrix_world.to_3x3()
    cam.location += m @ Vector((((x0 + x1) / 2 / 160 - .5) * s, ((y0 + y1) / 2 / 160 - .5) * s, 0))
    cam.data.ortho_scale = s * max(x1 - x0, y1 - y0) / 160 * 1.12

if __name__ == '__main__':
    mode, decor = sys.argv[1], sys.argv[2]
    petit = '--petit' in sys.argv
    only = [a for a in sys.argv[3:] if not a.startswith('--')]
    base = f'{OUT}/jardin/decors/{decor}'
    if mode == 'fond':
        random.seed(sum(map(ord, decor)))
        reset(); build_fond(decor)
        render(f'{base}/fond.png', *((960, 540, 20) if petit else (2560, 1440, 32)), False)
    else:
        items = [(n, f, '') for n, f in RESIDENTS.items()] + [(n, f, 'objets/') for n, f in OBJETS[decor].items()]
        for name, fn, sub in items:
            if only and name not in only: continue
            random.seed(sum(map(ord, name + decor)))
            reset(); fn(decor)
            P = PAL[decor]
            lights(P['sky'][0], P['sky'][1], P['sun'], sun=3.2, amb=.7)
            if mode == 'glb':
                os.makedirs(f'{OUT}/modeles3d/{decor}', exist_ok=True)
                for o in bpy.context.scene.objects: o.select_set(o.type in ('CURVE', 'MESH'))
                courbes = [o for o in bpy.context.scene.objects if o.type == 'CURVE']
                if courbes:
                    bpy.ops.object.select_all(action='DESELECT')
                    for o in courbes: o.select_set(True)
                    bpy.context.view_layer.objects.active = courbes[0]
                    bpy.ops.object.convert(target='MESH')
                bpy.ops.object.select_all(action='DESELECT')
                for o in bpy.context.scene.objects: o.select_set(o.type == 'MESH')
                bpy.ops.export_scene.gltf(use_selection=True, filepath=f'{OUT}/modeles3d/{decor}/{name}.glb', export_apply=True)
            else:
                frame_square()
                size = 400 if petit else 1024
                recadrer()
                render(f'{base}/{sub}{name}.png', size, size, 16 if petit else 32, True)
