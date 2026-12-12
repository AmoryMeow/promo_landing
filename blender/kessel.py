import argparse
import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector

PALETTE = {
    "graphite": "#2B2D30",
    "chalk": "#E9E6E0",
    "sage": "#9AA79A",
    "terracotta": "#C0674A",
}

TOWER_Y = 0.03

CAMERAS = {
    "hero": {"distance": 1.05, "azimuth": -30, "elevation": 12, "target_z": 0.16},
    "wide": {"distance": 1.45, "azimuth": -30, "elevation": 14, "target_z": 0.23},
}

EXPLODE = {
    "shell_left": ((-0.13, 0.0, 0.0), 0.0, 0.6),
    "shell_right": ((0.13, 0.0, 0.0), 0.0, 0.6),
    "ring": ((0.0, 0.0, 0.055), 0.15, 0.75),
    "tank": ((0.0, 0.0, 0.11), 0.2, 0.8),
    "water": ((0.0, 0.0, 0.11), 0.2, 0.8),
    "lid": ((0.0, 0.0, 0.17), 0.25, 0.85),
    "group_arm": ((0.0, -0.09, 0.0), 0.3, 0.9),
    "group_head": ((0.0, -0.09, 0.0), 0.3, 0.9),
    "basket": ((0.0, -0.09, -0.05), 0.35, 0.95),
    "handle": ((0.0, -0.09, -0.05), 0.35, 0.95),
}
ROOT = Path(__file__).resolve().parent.parent


def project_path(value):
    path = Path(value).expanduser()
    return path if path.is_absolute() else ROOT / path


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(prog="kessel.py")
    parser.add_argument("--mode", choices=("still", "exploded", "turntable"), default="still")
    parser.add_argument("--color", choices=PALETTE, default="graphite")
    parser.add_argument("--out", help="image file, or a folder for frame sequences")
    parser.add_argument("--frames", type=int, default=72)
    parser.add_argument("--t", type=float, help="render one exploded frame at this progress, 0..1")
    parser.add_argument("--res", type=int, default=1080)
    parser.add_argument("--samples", type=int, default=128)
    parser.add_argument("--device", choices=("gpu", "cpu"), default="gpu")
    parser.add_argument("--save", help="also save the scene as a .blend file")
    return parser.parse_args(argv)


def hex_to_linear(value):
    value = value.lstrip("#")
    channels = [int(value[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    linear = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels]
    return (*linear, 1.0)


def material(name, color, **inputs):
    mat = bpy.data.materials.new(name)
    nodes = mat.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nodes.new("ShaderNodeBsdfPrincipled")
        output = nodes.get("Material Output") or nodes.new("ShaderNodeOutputMaterial")
        mat.node_tree.links.new(bsdf.outputs["BSDF"], output.inputs["Surface"])
    bsdf.inputs["Base Color"].default_value = color
    for key, value in inputs.items():
        bsdf.inputs[key].default_value = value
    return mat


def make_materials(body_hex):
    return {
        "paint": material(
            "Paint",
            hex_to_linear(body_hex),
            Roughness=0.38,
            **{"Coat Weight": 0.35, "Coat Roughness": 0.15},
        ),
        "copper": material("Copper", (0.955, 0.638, 0.538, 1.0), Metallic=1.0, Roughness=0.22),
        "steel": material("Steel", (0.9, 0.9, 0.9, 1.0), Metallic=1.0, Roughness=0.12),
        "dark": material("Dark", hex_to_linear("#1A1A1C"), Roughness=0.55),
        "glass": material(
            "Glass",
            (1.0, 1.0, 1.0, 1.0),
            Roughness=0.0,
            IOR=1.45,
            **{"Transmission Weight": 1.0},
        ),
        "water": material(
            "Water",
            (0.92, 0.97, 1.0, 1.0),
            Roughness=0.0,
            IOR=1.33,
            **{"Transmission Weight": 1.0},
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


def capsule_profile(radius, z0, z1):
    return arc(0.0, z0 + radius, radius, -90, 0, 16) + arc(0.0, z1 - radius, radius, 0, 90, 16)


def lathe(name, profile, mat, *, closed=False, angle=math.tau, start=0.0, segments=128):
    full = math.isclose(angle, math.tau)
    columns = segments if full else segments + 1
    bm = bmesh.new()

    rings = []
    for r, z in profile:
        if r < 1e-7:
            rings.append([bm.verts.new((0.0, 0.0, z))] * columns)
        else:
            rings.append(
                [
                    bm.verts.new(
                        (
                            r * math.cos(start + angle * j / segments),
                            r * math.sin(start + angle * j / segments),
                            z,
                        )
                    )
                    for j in range(columns)
                ]
            )

    count = len(rings)
    for i in range(count if closed else count - 1):
        a, b = rings[i], rings[(i + 1) % count]
        for j in range(segments):
            k = (j + 1) % columns
            face = list(dict.fromkeys([a[j], a[k], b[k], b[j]]))
            if len(face) >= 3:
                bm.faces.new(face)

    if not full and closed:
        bm.faces.new([ring[0] for ring in rings])
        bm.faces.new([ring[-1] for ring in reversed(rings)])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    mesh.shade_smooth()
    mesh.set_sharp_from_angle(angle=math.radians(50))
    mesh.materials.append(mat)

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def place(obj, location=(0.0, 0.0, 0.0), rotation=(0.0, 0.0, 0.0), parent=None):
    obj.location = location
    obj.rotation_euler = tuple(math.radians(a) for a in rotation)
    obj.parent = parent
    return obj


def build_model(materials):
    root = bpy.data.objects.new("Kessel", None)
    bpy.context.scene.collection.objects.link(root)
    m = materials
    tower = (0.0, TOWER_Y, 0.0)

    parts = {
        "base": place(lathe("Base", solid_profile(0.12, 0.0, 0.022, 0.006, 0.008), m["dark"]), parent=root),
        "tray": place(
            lathe("Tray", solid_profile(0.05, 0.0, 0.006, 0.0, 0.003), m["steel"]),
            (0.0, -0.065, 0.022),
            parent=root,
        ),
        "pump": place(
            lathe("Pump", solid_profile(0.018, 0.0, 0.045, 0.003, 0.003), m["dark"]),
            (0.035, TOWER_Y + 0.025, 0.026),
            parent=root,
        ),
        "boiler": place(lathe("Boiler", capsule_profile(0.042, 0.075, 0.215), m["copper"]), tower, parent=root),
        "shell": place(
            lathe("Shell", tube_profile(0.072, 0.078, 0.022, 0.25, 0.003), m["paint"], closed=True),
            tower,
            parent=root,
        ),
        "shell_left": place(
            lathe("ShellLeft", tube_profile(0.072, 0.078, 0.022, 0.25, 0.003), m["paint"], closed=True, angle=math.pi, start=math.pi / 2),
            tower,
            parent=root,
        ),
        "shell_right": place(
            lathe("ShellRight", tube_profile(0.072, 0.078, 0.022, 0.25, 0.003), m["paint"], closed=True, angle=math.pi, start=-math.pi / 2),
            tower,
            parent=root,
        ),
        "pipe": place(
            lathe("Pipe", solid_profile(0.006, 0.0, 0.03, 0.0, 0.0), m["copper"]),
            (0.0, TOWER_Y - 0.04, 0.168),
            (90, 0, 0),
            parent=root,
        ),
        "ring": place(
            lathe("CopperRing", tube_profile(0.071, 0.0785, 0.25, 0.258, 0.002), m["copper"], closed=True),
            tower,
            parent=root,
        ),
        "tank": place(lathe("Tank", cup_profile(0.064, 0.07, 0.258, 0.31, 0.004, 0.004), m["glass"]), tower, parent=root),
        "water": place(lathe("Water", solid_profile(0.0635, 0.2625, 0.295, 0.0035, 0.0), m["water"]), tower, parent=root),
        "lid": place(lathe("Lid", solid_profile(0.074, 0.31, 0.322, 0.002, 0.005), m["paint"]), tower, parent=root),
        "group_arm": place(
            lathe("GroupArm", solid_profile(0.012, 0.0, 0.04, 0.0, 0.0), m["steel"]),
            (0.0, TOWER_Y - 0.068, 0.168),
            (90, 0, 0),
            parent=root,
        ),
        "group_head": place(
            lathe("GroupHead", solid_profile(0.034, 0.0, 0.03, 0.003, 0.004), m["steel"]),
            (0.0, -0.075, 0.15),
            parent=root,
        ),
        "basket": place(
            lathe("Basket", solid_profile(0.031, 0.0, 0.022, 0.006, 0.002), m["steel"]),
            (0.0, -0.075, 0.126),
            parent=root,
        ),
        "handle": place(
            lathe("Handle", solid_profile(0.008, 0.0, 0.09, 0.008, 0.008), m["dark"]),
            (0.0, -0.1, 0.137),
            (100, 0, 0),
            parent=root,
        ),
    }
    parts["dial"] = place(
        lathe("Dial", solid_profile(0.012, 0.0, 0.01, 0.0, 0.003), m["copper"]),
        (0.0, -0.077, 0.215),
        (90, 0, 0),
        parent=parts["shell_right"],
    )
    return root, parts


def ease(t, start, end):
    u = min(max((t - start) / (end - start), 0.0), 1.0)
    return u * u * (3 - 2 * u)


def explode(parts, rest, t):
    for name, (offset, start, end) in EXPLODE.items():
        parts[name].location = rest[name] + Vector(offset) * ease(t, start, end)
    split = t > 0
    parts["shell"].hide_render = split
    parts["shell_left"].hide_render = not split
    parts["shell_right"].hide_render = not split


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


def build_stage(camera_name):
    scene = bpy.context.scene
    preset = CAMERAS[camera_name]

    target = bpy.data.objects.new("Target", None)
    target.location = (0.0, 0.0, preset["target_z"])
    scene.collection.objects.link(target)

    camera_data = bpy.data.cameras.new("Camera")
    camera_data.lens = 70
    camera = bpy.data.objects.new("Camera", camera_data)
    distance = preset["distance"]
    azimuth, elevation = math.radians(preset["azimuth"]), math.radians(preset["elevation"])
    camera.location = (
        distance * math.cos(elevation) * math.sin(azimuth),
        -distance * math.cos(elevation) * math.cos(azimuth),
        preset["target_z"] + distance * math.sin(elevation),
    )
    scene.collection.objects.link(camera)
    look_at(camera, target)
    scene.camera = camera

    area_light("Key", (-0.6, -0.55, 0.8), 0.6, 60, target, shadow=False)
    area_light("Top", (0.0, 0.0, 1.2), 1.2, 40, target)
    area_light("Rim", (0.5, 0.6, 0.55), 0.3, 50, target, shadow=False)
    area_light("Fill", (0.75, -0.6, 0.25), 1.0, 20, target, shadow=False)

    world = bpy.data.worlds.new("Studio")
    scene.world = world
    nodes = world.node_tree.nodes
    background = nodes.get("Background") or nodes.new("ShaderNodeBackground")
    output = nodes.get("World Output") or nodes.new("ShaderNodeOutputWorld")
    world.node_tree.links.new(background.outputs["Background"], output.inputs["Surface"])
    hdri = Path(bpy.utils.system_resource("DATAFILES")) / "studiolights/world/studio.exr"
    if hdri.exists():
        env = nodes.new("ShaderNodeTexEnvironment")
        env.image = bpy.data.images.load(str(hdri))
        world.node_tree.links.new(env.outputs["Color"], background.inputs["Color"])
    background.inputs["Strength"].default_value = 0.25

    bpy.ops.mesh.primitive_plane_add(size=4)
    floor = bpy.context.active_object
    floor.name = "ShadowCatcher"
    floor.is_shadow_catcher = True


def use_gpu():
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = "METAL"
        prefs.get_devices()
        for device in prefs.devices:
            device.use = True
        bpy.context.scene.cycles.device = "GPU"
    except Exception as error:
        print(f"GPU unavailable, rendering on CPU: {error}")


def configure_render(args):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    if args.device == "gpu":
        use_gpu()
    scene.cycles.samples = args.samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x = args.res
    scene.render.resolution_y = args.res
    scene.render.film_transparent = True
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.exposure = -0.7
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

    root, parts = build_model(make_materials(PALETTE[args.color]))
    rest = {name: obj.location.copy() for name, obj in parts.items()}
    explode(parts, rest, 0.0)
    build_stage("wide" if args.mode == "exploded" else "hero")
    configure_render(args)

    if args.save:
        blend = project_path(args.save)
        blend.parent.mkdir(parents=True, exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=str(blend))

    if args.mode == "still":
        render_frame(project_path(args.out or "blender/out/still.png"))
    elif args.mode == "turntable":
        out_dir = project_path(args.out or "blender/out/turntable")
        for i in range(args.frames):
            root.rotation_euler.z = math.tau * i / args.frames
            render_frame(out_dir / f"{i:03d}.png")
    elif args.t is not None:
        explode(parts, rest, args.t)
        render_frame(project_path(args.out or "blender/out/exploded.png"))
    else:
        out_dir = project_path(args.out or "blender/out/exploded")
        for i in range(args.frames):
            explode(parts, rest, i / (args.frames - 1))
            render_frame(out_dir / f"{i:03d}.png")


main()
