import argparse
import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector

PALETTE = {
    "graphite": {"hex": "#2B2D30", "matte": False},
    "chalk": {"hex": "#E9E6E0", "matte": False},
    "sage": {"hex": "#9AA79A", "matte": False},
    "terracotta": {"hex": "#7A3B28", "matte": True},
    "steel": {"hex": "#4A6886", "matte": False},
}

ROOT = Path(__file__).resolve().parent.parent

CAMERAS = {
    "hero": {"distance": 1.15, "azimuth": -25, "elevation": 14, "target_z": 0.15},
    "close": {"distance": 0.85, "azimuth": -25, "elevation": 14, "target_z": 0.15},
    "wide": {"distance": 2.3, "azimuth": -25, "elevation": 12, "target_z": 0.4},
    "room": {"distance": 1.35, "azimuth": -25, "elevation": 16, "target_z": 0.13},
    "lineup": {"distance": 1.7, "azimuth": -25, "elevation": 22, "target_z": 0.17},
}

MODELS = {
    "go": {"scale": (0.85, 0.85, 0.78), "dock": False},
    "lumen": {"scale": (1.0, 1.0, 1.0), "dock": False},
    "pro": {"scale": (1.12, 1.12, 1.12), "dock": True},
}
DOCK_HEIGHT = 0.012

MODES = [
    ((1.0, 0.72, 0.42, 1.0), 0.0),
    ((1.0, 0.4, 0.1, 1.0), 0.14),
    ((1.0, 0.62, 0.32, 1.0), 0.45),
    ((1.0, 0.84, 0.66, 1.0), 0.75),
    ((0.84, 0.92, 1.0, 1.0), 1.0),
]
LED_STRENGTH = 14.0
DIFFUSER_STRENGTH = 1.5
LAMP_POWER = 12.0

EXPLODE_GAP = 0.07
EXPLODE_END = 0.9  # the last moving part stops here
EXPLODE = [
    ("base", 0.015, 0),
    ("battery", 0.0135, 25),
    ("mainboard", 0.024, 30),
    ("base_cover", 0.034, 20),
    ("stem", 0.13, 0),
    ("diffuser", 0.2165, -30),
    ("led_board", 0.225, -35),
    ("heatsink", 0.235, 10),
    ("shade", 0.25, 0),
]


def project_path(value):
    path = Path(value).expanduser()
    return path if path.is_absolute() else ROOT / path


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(prog="lamp.py")
    parser.add_argument("--mode", choices=("still", "exploded", "modes"), default="still")
    parser.add_argument("--color", choices=PALETTE, default="sage")
    parser.add_argument("--model", choices=MODELS, default="lumen")
    parser.add_argument("--camera", choices=CAMERAS, default="hero", help="camera for still renders")
    parser.add_argument("--out", help="image file, or a folder for frame sequences")
    parser.add_argument("--frames", type=int, default=72)
    parser.add_argument("--skip-existing", action="store_true", help="keep sequence frames that are already rendered")
    parser.add_argument("--t", type=float, help="render one frame of the animation at this progress, 0..1")
    parser.add_argument("--res", type=int, default=1080)
    parser.add_argument("--samples", type=int, default=128)
    parser.add_argument("--device", choices=("gpu", "cpu"), default="cpu")
    parser.add_argument("--save", help="also save the scene as a .blend file")
    return parser.parse_args(argv)


def hex_to_linear(value):
    value = value.lstrip("#")
    channels = [int(value[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    linear = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels]
    return (*linear, 1.0)


def material(name, color, **inputs):
    mat = bpy.data.materials.new(name)
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = color
    for key, value in inputs.items():
        bsdf.inputs[key].default_value = value
    return mat


def make_materials(body):
    warm = (1.0, 0.72, 0.42, 1.0)
    finish = {"Roughness": 0.75} if body["matte"] else {"Roughness": 0.45, "Coat Weight": 0.2}
    return {
        "paint": material("Paint", hex_to_linear(body["hex"]), **finish),
        "aluminium": material("Aluminium", (0.91, 0.92, 0.92, 1.0), Metallic=1.0, Roughness=0.5),
        "brass": material("Brass", (0.95, 0.78, 0.5, 1.0), Metallic=1.0, Roughness=0.25),
        "dark": material("Dark", hex_to_linear("#18181A"), Roughness=0.7, **{"Specular IOR Level": 0.25}),
        "pcb": material("PCB", hex_to_linear("#123024"), Roughness=0.75, **{"Specular IOR Level": 0.25}),
        "led_pcb": material("LedPCB", hex_to_linear("#101012"), Roughness=0.75, **{"Specular IOR Level": 0.25}),
        "shade_inner": material("ShadeInner", hex_to_linear("#F2EFEA"), Roughness=0.7),
        "table": material("Table", hex_to_linear("#151414"), Roughness=0.55),
        "chip": material("Chip", hex_to_linear("#0B0B0C"), Roughness=0.6),
        "phone": material("Phone", hex_to_linear("#0B0B0C"), Roughness=0.4),
        "led": material(
            "LED",
            (1.0, 0.95, 0.85, 1.0),
            Roughness=0.3,
            **{"Emission Color": warm, "Emission Strength": 12.0},
        ),
        "diffuser": material(
            "Diffuser",
            hex_to_linear("#E4E2DE"),
            Roughness=0.9,
            **{"Emission Color": warm, "Emission Strength": 0.6},
        ),
    }


def arc(cx, cz, radius, start_deg, end_deg, steps=8):
    return [
        (
            max(cx + radius * math.cos(math.radians(a)), 0.0),
            cz + radius * math.sin(math.radians(a)),
        )
        for a in (start_deg + (end_deg - start_deg) * i / steps for i in range(steps + 1))
    ]


def solid_profile(radius, z0, z1, bottom_round=0.0, top_round=0.0):
    points = [(0.0, z0)]
    points += arc(radius - bottom_round, z0 + bottom_round, bottom_round, -90, 0) if bottom_round else [(radius, z0)]
    points += arc(radius - top_round, z1 - top_round, top_round, 0, 90) if top_round else [(radius, z1)]
    points.append((0.0, z1))
    return points


def tube_profile(r_in, r_out, z0, z1, round_):
    return (
        arc(r_out - round_, z0 + round_, round_, -90, 0)
        + arc(r_out - round_, z1 - round_, round_, 0, 90)
        + arc(r_in + round_, z1 - round_, round_, 90, 180)
        + arc(r_in + round_, z0 + round_, round_, 180, 270)
    )


def cup_profile(r_in, r_out, z0, z1, wall, round_):
    return (
        [(0.0, z0)]
        + arc(r_out - round_, z0 + round_, round_, -90, 0)
        + [(r_out, z1), (r_in, z1)]
        + arc(r_in - round_, z0 + wall + round_, round_, 0, -90)
        + [(0.0, z0 + wall)]
    )


def dome_profile(radius, height, z0, thickness, steps=24):
    outer = [(radius * math.cos(a), z0 + height * math.sin(a)) for a in (math.pi / 2 * i / steps for i in range(steps + 1))]
    inner_r, inner_h = radius - thickness, height - thickness
    inner = [(inner_r * math.cos(a), z0 + inner_h * math.sin(a)) for a in (math.pi / 2 * i / steps for i in range(steps, -1, -1))]
    return outer + inner


def to_object(name, bm, mat, smooth=True):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    if smooth:
        mesh.shade_smooth()
        mesh.set_sharp_from_angle(angle=math.radians(50))
    mesh.materials.append(mat)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def lathe(name, profile, mat, *, closed=False, segments=128):
    bm = bmesh.new()
    rings = []
    for r, z in profile:
        if r < 1e-7:
            rings.append([bm.verts.new((0.0, 0.0, z))] * segments)
        else:
            rings.append(
                [bm.verts.new((r * math.cos(math.tau * j / segments), r * math.sin(math.tau * j / segments), z)) for j in range(segments)]
            )
    count = len(rings)
    for i in range(count if closed else count - 1):
        a, b = rings[i], rings[(i + 1) % count]
        for j in range(segments):
            k = (j + 1) % segments
            face = list(dict.fromkeys([a[j], a[k], b[k], b[j]]))
            if len(face) >= 3:
                try:
                    bm.faces.new(face)
                except ValueError:
                    pass
    return to_object(name, bm, mat)


def boxes(name, specs, mat):
    bm = bmesh.new()
    for size, location, angle in specs:
        matrix = (
            Matrix.Translation(location)
            @ Matrix.Rotation(angle, 4, "Z")
            @ Matrix.Diagonal((*size, 1.0))
        )
        bmesh.ops.create_cube(bm, size=1.0, matrix=matrix)
    return to_object(name, bm, mat, smooth=False)


def cylinders(name, specs, mat, segments=16):
    bm = bmesh.new()
    for radius, height, location in specs:
        matrix = Matrix.Translation((location[0], location[1], location[2] + height / 2))
        bmesh.ops.create_cone(bm, cap_ends=True, segments=segments, radius1=radius, radius2=radius, depth=height, matrix=matrix)
    return to_object(name, bm, mat, smooth=False)


def group(name, children, root):
    empty = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(empty)
    empty.parent = root
    for child in children:
        child.parent = empty
    return empty


def build_model(m):
    root = bpy.data.objects.new("Lamp", None)
    bpy.context.scene.collection.objects.link(root)

    base = lathe("BaseCup", cup_profile(0.068, 0.078, 0.0, 0.03, 0.004, 0.005), m["paint"])
    battery = group(
        "Battery",
        [
            lathe("BatteryCell", solid_profile(0.034, 0.005, 0.022, 0.003, 0.003), m["dark"]),
            lathe("BatteryBand", tube_profile(0.0338, 0.0346, 0.011, 0.016, 0.0003), m["brass"], closed=True),
        ],
        root,
    )

    chips = [
        ((0.018, 0.018, 0.003), (0.0, 0.0, 0.0255), 0.0),
        ((0.010, 0.007, 0.002), (0.03, 0.012, 0.025), 0.4),
        ((0.010, 0.007, 0.002), (-0.028, -0.018, 0.025), -0.3),
        ((0.006, 0.006, 0.0015), (0.012, -0.034, 0.0248), 0.0),
        ((0.006, 0.006, 0.0015), (-0.02, 0.03, 0.0248), 0.0),
        ((0.004, 0.012, 0.0025), (0.045, -0.02, 0.0252), 0.2),
    ]
    mainboard = group(
        "Mainboard",
        [
            lathe("MainboardPCB", solid_profile(0.062, 0.0225, 0.0241), m["pcb"]),
            boxes("MainboardChips", chips, m["chip"]),
        ],
        root,
    )

    base_cover = group(
        "BaseCover",
        [
            lathe("Cover", solid_profile(0.078, 0.03, 0.036, 0.0, 0.003), m["paint"]),
            lathe("TouchRing", tube_profile(0.05, 0.057, 0.0355, 0.0375, 0.0008), m["brass"], closed=True),
        ],
        root,
    )

    stem = lathe("Stem", solid_profile(0.0075, 0.036, 0.226, 0.0, 0.0), m["aluminium"])

    diffuser = lathe("Diffuser", solid_profile(0.104, 0.214, 0.219, 0.002, 0.0), m["diffuser"])

    leds = []
    for ring_radius, count in ((0.03, 12), (0.055, 20), (0.08, 28)):
        for i in range(count):
            a = math.tau * i / count
            leds.append(((0.0045, 0.0045, 0.0012), (ring_radius * math.cos(a), ring_radius * math.sin(a), 0.2237), a))
    led_board = group(
        "LedBoard",
        [
            lathe("LedPCB", solid_profile(0.092, 0.2245, 0.2261), m["led_pcb"]),
            boxes("LEDs", leds, m["led"]),
        ],
        root,
    )

    fins = []
    for i in range(32):
        a = math.tau * i / 32
        fins.append(((0.034, 0.0022, 0.018), (0.06 * math.cos(a), 0.06 * math.sin(a), 0.239), a))
    heatsink = group(
        "Heatsink",
        [
            lathe("HeatsinkPlate", solid_profile(0.085, 0.2262, 0.231, 0.0, 0.001), m["aluminium"]),
            boxes("HeatsinkFins", fins, m["aluminium"]),
        ],
        root,
    )

    shade = group(
        "Shade",
        [
            lathe("ShadeOuter", dome_profile(0.11, 0.085, 0.212, 0.0035), m["paint"], closed=True),
            lathe("ShadeInner", dome_profile(0.1063, 0.0813, 0.2121, 0.0008), m["shade_inner"], closed=True),
        ],
        root,
    )

    parts = {
        "base": base,
        "battery": battery,
        "mainboard": mainboard,
        "base_cover": base_cover,
        "stem": stem,
        "diffuser": diffuser,
        "led_board": led_board,
        "heatsink": heatsink,
        "shade": shade,
    }
    for obj in parts.values():
        obj.parent = root
    return root, parts


def apply_model(root, materials, name):
    preset = MODELS[name]
    root.scale = preset["scale"]
    if not preset["dock"]:
        return
    root.location.z = DOCK_HEIGHT
    lathe("Dock", solid_profile(0.19, 0.0, DOCK_HEIGHT, 0.002, 0.004), materials["paint"])
    boxes("Phone", [((0.072, 0.15, 0.008), (0.0, -0.13, DOCK_HEIGHT + 0.004), math.pi / 2)], materials["phone"])


def ease(t, start, end):
    u = min(max((t - start) / (end - start), 0.0), 1.0)
    return u * u * (3 - 2 * u)


def explode(parts, rest, t):
    for index, (name, pivot_z, tilt) in enumerate(EXPLODE):
        start = 0.05 * (len(EXPLODE) - 1 - index)
        k = ease(t, start, start + 0.55)
        pivot = Vector((0.0, 0.0, pivot_z))
        parts[name].matrix_basis = (
            Matrix.Translation(Vector((0.0, 0.0, EXPLODE_GAP * index * k)) + pivot)
            @ Matrix.Rotation(math.radians(tilt * k), 4, "X")
            @ Matrix.Translation(-pivot)
            @ rest[name]
        )


def set_light(materials, lamp, t):
    position = min(max(t, 0.0), 1.0) * (len(MODES) - 1)
    index = min(int(position), len(MODES) - 2)
    k = ease(position - index, 0.3, 0.7)
    (color_a, level_a), (color_b, level_b) = MODES[index], MODES[index + 1]
    color = tuple(a + (b - a) * k for a, b in zip(color_a, color_b))
    level = level_a + (level_b - level_a) * k
    for name, strength in (("led", LED_STRENGTH), ("diffuser", DIFFUSER_STRENGTH)):
        bsdf = materials[name].node_tree.nodes["Principled BSDF"]
        bsdf.inputs["Emission Color"].default_value = color
        bsdf.inputs["Emission Strength"].default_value = strength * level
    if lamp:
        lamp.data.color = color[:3]
        lamp.data.energy = LAMP_POWER * level


def blend_presets(a, b, k):
    return {key: a[key] + (b[key] - a[key]) * k for key in a}


def place_camera(stage, preset):
    distance = preset["distance"]
    azimuth, elevation = math.radians(preset["azimuth"]), math.radians(preset["elevation"])
    stage["target"].location = (0.0, 0.0, preset["target_z"])
    stage["camera"].location = (
        distance * math.cos(elevation) * math.sin(azimuth),
        -distance * math.cos(elevation) * math.cos(azimuth),
        preset["target_z"] + distance * math.sin(elevation),
    )


def look_at(obj, target):
    constraint = obj.constraints.new("TRACK_TO")
    constraint.target = target
    constraint.track_axis = "TRACK_NEGATIVE_Z"
    constraint.up_axis = "UP_Y"


def area_light(name, location, size, power, target, shadow=True):
    data = bpy.data.lights.new(name, "AREA")
    data.size = size
    data.energy = power
    data.use_shadow = shadow
    obj = bpy.data.objects.new(name, data)
    obj.location = location
    bpy.context.scene.collection.objects.link(obj)
    look_at(obj, target)
    return obj


def build_stage(materials, dark_room, product):
    scene = bpy.context.scene

    target = bpy.data.objects.new("Target", None)
    scene.collection.objects.link(target)

    camera_data = bpy.data.cameras.new("Camera")
    camera_data.lens = 70
    camera = bpy.data.objects.new("Camera", camera_data)
    scene.collection.objects.link(camera)
    look_at(camera, target)
    scene.camera = camera

    dim = 0.35 if dark_room else 1.0
    key = area_light("Key", (-0.7, -0.6, 0.9), 0.8, 45 * dim, target, shadow=False)
    rim = area_light("Rim", (0.6, 0.7, 0.6), 0.4, 60 * dim, target, shadow=False)
    if dark_room:
        body = bpy.data.collections.new("LampBody")
        for obj in product.children_recursive:
            if obj.type == "MESH":
                body.objects.link(obj)
        for light in (key, rim):
            light.light_linking.receiver_collection = body
    lamp = None
    if dark_room:
        lamp_data = bpy.data.lights.new("Lamp", "SPOT")
        lamp_data.spot_size = math.radians(150)
        lamp_data.spot_blend = 0.6
        lamp_data.shadow_soft_size = 0.08
        lamp = bpy.data.objects.new("Lamp", lamp_data)
        lamp.location = (0.0, 0.0, 0.205)
        scene.collection.objects.link(lamp)
    else:
        area_light("Top", (0.0, 0.0, 1.4), 1.2, 30, target)

    world = bpy.data.worlds.new("Studio")
    scene.world = world
    nodes = world.node_tree.nodes
    background = nodes["Background"]
    hdri = Path(bpy.utils.system_resource("DATAFILES")) / "studiolights/world/studio.exr"
    if hdri.exists():
        env = nodes.new("ShaderNodeTexEnvironment")
        env.image = bpy.data.images.load(str(hdri))
        world.node_tree.links.new(env.outputs["Color"], background.inputs["Color"])
    background.inputs["Strength"].default_value = 0.015 if dark_room else 0.2

    bpy.ops.mesh.primitive_plane_add(size=6)
    floor = bpy.context.active_object
    if dark_room:
        floor.name = "Table"
        floor.data.materials.append(materials["table"])
    else:
        floor.name = "ShadowCatcher"
        floor.is_shadow_catcher = True

    return {"camera": camera, "target": target, "lamp": lamp}


def configure_render(args, dark_room):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    if args.device == "gpu":
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = "METAL"
        prefs.get_devices()
        for device in prefs.devices:
            device.use = True
        scene.cycles.device = "GPU"
    scene.cycles.samples = args.samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x = args.res
    scene.render.resolution_y = args.res
    scene.render.film_transparent = not dark_room
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.exposure = -1.0
    for look in ("AgX - Medium High Contrast", "Medium High Contrast"):
        try:
            scene.view_settings.look = look
            break
        except TypeError:
            pass
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.use_persistent_data = True


def render_frame(path):
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.context.scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    print(f"Saved {path}")


def main():
    args = parse_args()
    bpy.ops.wm.read_factory_settings(use_empty=True)

    materials = make_materials(PALETTE[args.color])
    root, parts = build_model(materials)
    apply_model(root, materials, args.model)
    rest = {name: obj.matrix_basis.copy() for name, obj in parts.items()}
    dark_room = args.mode == "modes"
    stage = build_stage(materials, dark_room, root)
    configure_render(args, dark_room)
    set_light(materials, stage["lamp"], 0.5 if args.mode == "still" else 0.0)

    def exploded_frame(t):
        t *= EXPLODE_END
        explode(parts, rest, t)
        place_camera(stage, blend_presets(CAMERAS["close"], CAMERAS["wide"], ease(t, 0.0, 0.55)))

    def modes_frame(t):
        set_light(materials, stage["lamp"], t)
        place_camera(stage, CAMERAS["room"])

    frame = {"exploded": exploded_frame, "modes": modes_frame}.get(args.mode)
    place_camera(stage, CAMERAS[args.camera])

    if args.save:
        blend = project_path(args.save)
        blend.parent.mkdir(parents=True, exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=str(blend))

    if frame is None:
        render_frame(project_path(args.out or "blender/out/lamp.png"))
    elif args.t is not None:
        frame(args.t)
        render_frame(project_path(args.out or f"blender/out/lamp-{args.mode}.png"))
    else:
        out_dir = project_path(args.out or f"blender/out/lamp-{args.mode}")
        for i in range(args.frames):
            path = out_dir / f"{i:03d}.png"
            if args.skip_existing and path.exists():
                continue
            frame(i / (args.frames - 1))
            render_frame(path)


if __name__ == "__main__":
    main()
