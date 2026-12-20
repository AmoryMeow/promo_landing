import argparse
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.dont_write_bytecode = True
import lamp  # noqa: E402

LAMP_COLOR = (1.0, 0.6, 0.3)
LAMP_POWER = 34.0

BOOKS = [
    ((0.235, 0.165, 0.030), "#3F5F82", 4),
    ((0.215, 0.150, 0.022), "#D8CFC0", -5),
    ((0.190, 0.135, 0.026), "#8A4B36", 9),
]


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(prog="room.py")
    parser.add_argument("--light", choices=("off", "on"), default="on")
    parser.add_argument("--scene", choices=("living", "bedroom", "shelf"), default="living")
    parser.add_argument("--color", choices=lamp.PALETTE, help="lamp color, if not the scene's own")
    parser.add_argument("--assets", default="blender/assets", help="folder with Poly Haven glTF models")
    parser.add_argument("--width", type=int, default=560)
    parser.add_argument("--height", type=int, default=315)
    parser.add_argument("--samples", type=int, default=32)
    parser.add_argument("--out", default="blender/out/room.png")
    parser.add_argument("--save", help="also save the scene as a .blend file")
    return parser.parse_args(argv)


def bounds(objects):
    corners = [obj.matrix_world @ Vector(c) for obj in objects if obj.type == "MESH" for c in obj.bound_box]
    low = Vector(min(c[i] for c in corners) for i in range(3))
    high = Vector(max(c[i] for c in corners) for i in range(3))
    return low, high


def place_asset(assets, name, location, rotation=0, scale=1.0):
    """Import a model so that the centre of its bottom stands on `location`."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(assets / name / f"{name}.gltf"))
    objects = [obj for obj in bpy.data.objects if obj not in before]
    root = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(root)
    for obj in objects:
        if obj.parent is None:
            obj.parent = root
    root.matrix_world = Matrix.Rotation(math.radians(rotation), 4, "Z") @ Matrix.Scale(scale, 4)
    bpy.context.view_layer.update()
    low, high = bounds(objects)
    root.location = Vector(location) - Vector(((low.x + high.x) / 2, (low.y + high.y) / 2, low.z))
    bpy.context.view_layer.update()
    print(f"{name}: size {tuple(round(v, 3) for v in high - low)}")
    return high - low


def box(name, size, location, mat, angle=0.0):
    return lamp.boxes(name, [(size, location, math.radians(angle))], mat)


def matte(name, color, roughness=0.8):
    return lamp.material(name, lamp.hex_to_linear(color), Roughness=roughness, **{"Specular IOR Level": 0.3})


def build_books(x, y, z, books=BOOKS):
    pages = matte("Pages", "#E9E1D0", 0.95)
    for index, (size, color, angle) in enumerate(books):
        width, depth, height = size
        cover = matte(f"Cover{index}", color, 0.6)
        turn = math.radians(angle)
        lamp.boxes(f"Pages{index}", [((width - 0.008, depth - 0.006, height - 0.005), (x, y, z + height / 2), turn)], pages)
        spine = Vector((0, -depth / 2 + 0.001, 0)) @ Matrix.Rotation(-turn, 3, "Z")
        lamp.boxes(
            f"Cover{index}",
            [
                ((width, depth, 0.0025), (x, y, z + 0.00125), turn),
                ((width, depth, 0.0025), (x, y, z + height - 0.00125), turn),
                ((width, 0.0025, height), (x + spine.x, y + spine.y, z + height / 2), turn),
            ],
            cover,
        )
        z += height


def disc(name, radius, location, mat):
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=radius, depth=0.001, location=location, rotation=(math.pi / 2, 0, 0))
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    return obj


def build_picture(x, wall_y, z, width=0.5, height=0.7):
    frame = matte("Frame", "#4A3526", 0.5)
    paper = matte("Paper", "#E6DCCB", 0.95)
    y = wall_y - 0.0125
    t = 0.016
    lamp.boxes(
        "Frame",
        [
            ((width, 0.025, t), (x, y, z + height / 2 - t / 2), 0),
            ((width, 0.025, t), (x, y, z - height / 2 + t / 2), 0),
            ((t, 0.025, height), (x - width / 2 + t / 2, y, z), 0),
            ((t, 0.025, height), (x + width / 2 - t / 2, y, z), 0),
        ],
        frame,
    )
    box("Paper", (width - t, 0.004, height - t), (x, wall_y - 0.006, z), paper)
    disc("Sun", width * 0.2, (x + width * 0.1, wall_y - 0.0090, z + height * 0.17), matte("Sun", "#C98A4B", 0.95))
    box("Hill", (width - 2 * t, 0.001, height * 0.3), (x, wall_y - 0.0096, z - height * 0.35 + t), matte("Hill", "#A65F3E", 0.95))


def build_lamp(materials, location, on, model, power):
    root, _ = lamp.build_model(materials)
    root.scale = lamp.MODELS[model]["scale"]
    root.location = location
    for name, strength in (("led", lamp.LED_STRENGTH), ("diffuser", 5.0)):
        bsdf = materials[name].node_tree.nodes["Principled BSDF"]
        bsdf.inputs["Emission Color"].default_value = (*LAMP_COLOR, 1.0)
        bsdf.inputs["Emission Strength"].default_value = strength if on else 0.0
    if on:
        data = bpy.data.lights.new("Lamp", "SPOT")
        data.spot_size = math.radians(165)
        data.spot_blend = 0.5
        data.shadow_soft_size = 0.09
        data.color = LAMP_COLOR
        data.energy = power
        light = bpy.data.objects.new("Lamp", data)
        light.location = Vector(location) + Vector((0, 0, 0.205 * root.scale.z))
        bpy.context.scene.collection.objects.link(light)


def build_window_light(target, window, fill, color):
    side = lamp.area_light("Window", target.location + Vector((-2.6, -2.2, 1.0)), 0.35, window, target)
    side.data.color = color
    front = lamp.area_light("Fill", target.location + Vector((0.6, -3.2, 1.3)), 2.5, fill, target)
    front.data.color = color


def soft_box(name, size, location, mat, radius):
    obj = box(name, size, location, mat)
    bevel = obj.modifiers.new("Bevel", "BEVEL")
    bevel.width = radius
    bevel.segments = 8
    obj.data.shade_smooth()
    return obj


def repaint(name, mat):
    for obj in bpy.data.objects[name].children_recursive:
        if obj.type == "MESH":
            for slot in obj.material_slots:
                slot.material = mat


def build_mug(location, color):
    mat = matte("Mug", color, 0.35)
    mug = lamp.lathe("Mug", lamp.cup_profile(0.036, 0.040, 0, 0.092, 0.005, 0.006), mat)
    mug.location = location
    bpy.ops.mesh.primitive_torus_add(major_radius=0.026, minor_radius=0.0052, rotation=(math.pi / 2, 0, 0), location=Vector(location) + Vector((0.044, 0, 0.047)))
    bpy.context.active_object.data.materials.append(mat)
    bpy.context.active_object.data.shade_smooth()


def build_flowerpot(assets, location, plant="h", rotation=150):
    height = 0.115
    x, y, z = location
    pot = lamp.lathe("Pot", lamp.cup_profile(0.064, 0.070, 0, height, 0.008, 0.012), matte("Pot", "#E4DED3", 0.6))
    soil = lamp.lathe("Soil", lamp.solid_profile(0.0635, height - 0.03, height - 0.012), matte("Soil", "#2E2119", 1.0))
    pot.location = soil.location = location

    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(assets / "flower_gazania/flower_gazania.gltf"))
    for obj in set(bpy.data.objects) - before:
        if obj.name.startswith(f"flower_gazania_{plant}"):
            obj.matrix_world = Matrix.Translation((x, y, z + height - 0.014)) @ Matrix.Rotation(math.radians(rotation), 4, "Z") @ obj.matrix_world.to_3x3().to_4x4()
        else:
            bpy.data.objects.remove(obj)


def build_shell(wall_color, wall_y):
    box("Wall", (8, 0.1, 5), (0, wall_y + 0.05, 2), matte("Wall", wall_color, 0.95))
    box("Floor", (8, 6, 0.1), (0, -2.7, -0.05), matte("Floor", "#5B4636", 0.6))


def living_room(assets):
    build_shell("#B9AFA2", 0.27)
    top = place_asset(assets, "modern_wooden_cabinet", (0, 0, 0)).z
    build_books(-0.24, -0.02, top)
    build_flowerpot(assets, (0.38, 0.0, top))
    build_picture(0.55, 0.27, top + 0.215, width=0.32, height=0.43)
    return {"lamp": (0.12, -0.06, top), "target": (-0.02, 0.0, top + 0.235), "camera": (-0.22, -1.75, top + 0.36)}


def bedroom(assets):
    build_shell("#5E6F63", 0.27)
    top = place_asset(assets, "side_table_01", (0.2, 0.0, 0)).z
    linen, cover = matte("Linen", "#E8E1D6", 0.95), matte("Cover", "#B08968", 0.95)
    soft_box("Headboard", (1.7, 0.09, 1.0), (-1.0, 0.21, 0.5), matte("Headboard", "#C9B79F", 0.95), 0.035)
    soft_box("Mattress", (1.6, 2.0, 0.26), (-0.95, -0.85, 0.38), linen, 0.07)
    soft_box("Blanket", (1.66, 1.35, 0.2), (-0.95, -1.35, 0.44), cover, 0.07)
    place_asset(assets, "throw_pillows_01", (-0.72, -0.05, 0.49), scale=0.9)
    repaint("throw_pillows_01", matte("Pillow", "#6F8396", 0.95))
    build_books(0.34, -0.05, top, [BOOKS[1], ((0.190, 0.135, 0.026), "#3F5F82", 9)])
    build_mug((0.36, 0.12, top), "#D9D2C5")
    return {"lamp": (0.12, 0.02, top), "target": (-0.08, 0.0, top + 0.19), "camera": (0.02, -1.95, top + 0.42)}


def bookshelf(assets):
    build_shell("#A9786A", 0.27)
    place_asset(assets, "drawer_cabinet", (0, 0, 0))
    top, upper = 1.131, 1.452
    place_asset(assets, "book_encyclopedia_set_01", (-0.2, 0.0, upper), scale=0.9)
    build_books(0.22, 0.0, upper)
    build_flowerpot(assets, (-0.14, 0.02, top), plant="e", rotation=60)
    place_asset(assets, "standing_picture_frame_01", (-0.36, 0.0, top), rotation=-75, scale=0.95)
    glass = bpy.data.materials["standing_picture_frame_01_glass"].node_tree
    alpha = glass.nodes["Principled BSDF"].inputs["Alpha"]
    for link in list(alpha.links):
        glass.links.remove(link)
    alpha.default_value = 0.0
    place_asset(assets, "wooden_bowl_01", (0.38, 0.0, top), scale=0.6)
    return {"lamp": (0.14, -0.04, top), "target": (-0.06, 0.0, top + 0.235), "camera": (-0.35, -1.95, top + 0.33)}


DUSK = (0.45, 0.62, 1.0)

# Blue dusk light turns terracotta into burgundy, so the paint is brighter here.
DUSK_PAINT = {"terracotta": {"hex": "#D2602F"}}

SCENES = {
    "living": {"build": living_room, "color": "steel", "model": "lumen", "window": 45, "fill": 7, "light": DUSK},
    "bedroom": {"build": bedroom, "color": "terracotta", "model": "lumen", "window": 40, "fill": 8, "light": DUSK},
    "shelf": {"build": bookshelf, "color": "sage", "model": "go", "window": 45, "fill": 11, "light": DUSK},
}


def main():
    args = parse_args()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    preset = SCENES[args.scene]

    spots = preset["build"](lamp.project_path(args.assets))
    color = args.color or preset["color"]
    materials = lamp.make_materials({**lamp.PALETTE[color], **DUSK_PAINT.get(color, {})})
    build_lamp(materials, spots["lamp"], args.light == "on", preset["model"], LAMP_POWER)

    target = bpy.data.objects.new("Target", None)
    target.location = spots["target"]
    scene.collection.objects.link(target)
    build_window_light(target, preset["window"], preset["fill"], preset["light"])

    camera_data = bpy.data.cameras.new("Camera")
    camera_data.lens = 50
    camera = bpy.data.objects.new("Camera", camera_data)
    camera.location = spots["camera"]
    scene.collection.objects.link(camera)
    lamp.look_at(camera, target)
    scene.camera = camera

    world = bpy.data.worlds.new("Room")
    scene.world = world
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.35, 0.5, 1.0, 1.0)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.04

    scene.render.engine = "CYCLES"
    scene.cycles.samples = args.samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x = args.width
    scene.render.resolution_y = args.height
    scene.view_settings.view_transform = "AgX"
    scene.render.image_settings.file_format = "WEBP" if args.out.endswith(".webp") else "PNG"
    scene.render.image_settings.quality = 90
    scene.render.image_settings.color_mode = "RGB"

    if args.save:
        bpy.ops.wm.save_as_mainfile(filepath=str(lamp.project_path(args.save)))
    lamp.render_frame(lamp.project_path(args.out))


if __name__ == "__main__":
    main()
