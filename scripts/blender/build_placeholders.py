"""
Build placeholder GLB models for the ECE Component Explorer.

Run headless from the project root:
  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup \
      --python scripts/blender/build_placeholders.py

Reads src/data/components/*.json so that every GLB node is named exactly like a
part in the JSON and sits at the same rest position. Units are centimetres.
Output: public/models/<id>.glb (run `npm run models:compress` afterwards).
"""

import json
import os
import glob

import bpy  # provided by Blender

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", ".."))
COMPONENTS_DIR = os.path.join(ROOT, "src", "data", "components")
OUT_DIR = os.path.join(ROOT, "public", "models")

# Shape per (component id, part name). "box" uses size (x, y, z); "cylinder" uses (radius, height).
# Colours are linear RGBA for a simple Principled BSDF.
PCB = (0.05, 0.32, 0.12, 1.0)
CHIP = (0.02, 0.02, 0.02, 1.0)
HEADER = (0.05, 0.05, 0.05, 1.0)
METAL = (0.75, 0.75, 0.78, 1.0)
LED_RED = (0.9, 0.05, 0.05, 1.0)
PHOTO = (0.15, 0.1, 0.25, 1.0)
RESISTOR = (0.55, 0.4, 0.2, 1.0)
CAP = (0.1, 0.25, 0.7, 1.0)
PROBE = (0.2, 0.2, 0.22, 1.0)
PLASTIC = (0.7, 0.7, 0.7, 1.0)

SHAPES = {
    ("esp32-devkit", "board"): ("box", (5.5, 2.8, 0.16), PCB),
    ("esp32-devkit", "module"): ("box", (2.5, 1.8, 0.3), METAL),
    ("esp32-devkit", "header_left"): ("box", (2.5, 0.25, 0.6), HEADER),
    ("esp32-devkit", "header_right"): ("box", (2.5, 0.25, 0.6), HEADER),
    ("esp32-devkit", "usb"): ("box", (0.9, 0.7, 0.4), METAL),

    ("arduino-uno", "board"): ("box", (6.86, 5.33, 0.16), PCB),
    ("arduino-uno", "mcu"): ("box", (1.8, 1.8, 0.2), CHIP),
    ("arduino-uno", "usb"): ("box", (1.2, 1.1, 1.0), METAL),
    ("arduino-uno", "power_jack"): ("box", (1.1, 1.1, 1.0), METAL),
    ("arduino-uno", "header_digital"): ("box", (5.0, 0.25, 0.9), HEADER),
    ("arduino-uno", "header_power"): ("box", (3.0, 0.25, 0.9), HEADER),

    ("mpu6050", "board"): ("box", (2.1, 1.6, 0.16), PCB),
    ("mpu6050", "sensor"): ("box", (0.4, 0.4, 0.12), CHIP),
    ("mpu6050", "header"): ("box", (1.8, 0.25, 0.6), HEADER),

    ("ds18b20", "body"): ("cylinder", (0.25, 0.45), PROBE),
    ("ds18b20", "leads"): ("box", (0.6, 0.12, 0.5), METAL),

    ("led-photodiode", "base"): ("box", (2.0, 1.0, 0.16), PCB),
    ("led-photodiode", "led"): ("cylinder", (0.25, 0.6), LED_RED),
    ("led-photodiode", "photodiode"): ("box", (0.5, 0.5, 0.6), PHOTO),

    ("rc-set", "tray"): ("box", (4.0, 2.0, 0.1), PLASTIC),
    ("rc-set", "resistor"): ("box", (0.6, 0.25, 0.25), RESISTOR),
    ("rc-set", "capacitor"): ("cylinder", (0.25, 0.5), CAP),
}


def make_material(name, rgba):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = 0.45
    return mat


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def build_part(component_id, part, position):
    key = (component_id, part["name"])
    if key not in SHAPES:
        raise SystemExit(f"No shape defined for {key}. Add it to SHAPES in this script.")
    kind, dims, colour = SHAPES[key]

    if kind == "box":
        bpy.ops.mesh.primitive_cube_add(size=1, location=position)
        obj = bpy.context.active_object
        obj.scale = dims
    else:
        radius, height = dims
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=24, radius=radius, depth=height, location=position
        )
        obj = bpy.context.active_object

    obj.name = part["name"]
    obj.data.name = f"{component_id}.{part['name']}"

    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    obj.data.materials.clear()
    obj.data.materials.append(make_material(f"{component_id}.{part['name']}.mat", colour))
    return obj


def export_component(component):
    clear_scene()
    cid = component["id"]
    for part in component["parts"]:
        build_part(cid, part, tuple(part["position"]))

    os.makedirs(OUT_DIR, exist_ok=True)
    out_path = os.path.join(OUT_DIR, f"{cid}.glb")
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=True,
    )
    print(f"Wrote {out_path}")


def main():
    for path in sorted(glob.glob(os.path.join(COMPONENTS_DIR, "*.json"))):
        with open(path, encoding="utf-8") as f:
            component = json.load(f)
        if not component.get("placeholder", False):
            print(f"Skipping {component['id']}: not a placeholder")
            continue
        export_component(component)


main()
