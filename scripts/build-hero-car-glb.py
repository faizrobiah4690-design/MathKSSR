"""
Headless Blender 5.3 generator for INITIAL K: Genting Drift 3D hero vehicle.
Outputs a commercial-safe, metric (1 BU = 1 m), semantically rigged glTF 2.0 (.glb):
  - Forward: Blender +Y -> glTF -Z (export_yup=True)
  - Up:      Blender +Z -> glTF +Y
  - Nodes:   body, wheel_FL, wheel_FR, wheel_RL, wheel_RR, brakeLight, headLight, glass, spoiler, licensePlate
  - Mats:    paint_primary, paint_roof, paint_accent, trim_dark, glass_tinted, chrome_metal,
             headlight_emissive, taillight_emissive, tire_rubber, rim_alloy, brake_caliper

Usage:
  blender -b --factory-startup --python scripts/build-hero-car-glb.py -- <out.glb>
"""
import math
import os
import sys
import bpy
import bmesh
from mathutils import Matrix, Vector

argv = sys.argv
if "--" in argv:
    out_path = argv[argv.index("--") + 1]
else:
    out_path = os.path.abspath("D:/AntigravityStorage/scratch/kira-v-gt-raw.glb")

os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)

# Clean scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.unit_settings.scale_length = 1.0


def make_mat(name, base_color, metallic=0.0, roughness=0.5, coat=0.0, coat_rough=0.08,
             emission=None, emission_strength=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
        bsdf.inputs["Metallic"].default_value = metallic
        bsdf.inputs["Roughness"].default_value = roughness
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = coat
        if "Coat Roughness" in bsdf.inputs:
            bsdf.inputs["Coat Roughness"].default_value = coat_rough
        if emission is not None and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
        if alpha < 1.0 and "Alpha" in bsdf.inputs:
            bsdf.inputs["Alpha"].default_value = alpha
    if alpha < 1.0:
        mat.blend_method = "BLEND" if hasattr(mat, "blend_method") else "HASHED"
    return mat


mats = {
    "paint_primary": make_mat("paint_primary", (0.07, 0.36, 0.85), metallic=0.58, roughness=0.22, coat=0.95, coat_rough=0.06),
    "paint_roof": make_mat("paint_roof", (0.08, 0.11, 0.18), metallic=0.45, roughness=0.20, coat=0.92, coat_rough=0.06),
    "paint_accent": make_mat("paint_accent", (0.98, 0.72, 0.10), metallic=0.42, roughness=0.28, coat=0.65, coat_rough=0.10),
    "trim_dark": make_mat("trim_dark", (0.04, 0.05, 0.07), metallic=0.25, roughness=0.58),
    "glass_tinted": make_mat("glass_tinted", (0.04, 0.09, 0.16), metallic=0.12, roughness=0.06, coat=1.0, coat_rough=0.02, alpha=0.86),
    "chrome_metal": make_mat("chrome_metal", (0.86, 0.89, 0.93), metallic=0.96, roughness=0.12),
    "headlight_emissive": make_mat("headlight_emissive", (1.0, 0.98, 0.92), metallic=0.0, roughness=0.1, emission=(1.0, 0.97, 0.88), emission_strength=2.4),
    "taillight_emissive": make_mat("taillight_emissive", (0.95, 0.08, 0.12), metallic=0.0, roughness=0.15, emission=(1.0, 0.08, 0.12), emission_strength=2.2),
    "tire_rubber": make_mat("tire_rubber", (0.045, 0.048, 0.052), metallic=0.04, roughness=0.82),
    "rim_alloy": make_mat("rim_alloy", (0.76, 0.80, 0.86), metallic=0.92, roughness=0.20),
    "brake_caliper": make_mat("brake_caliper", (0.95, 0.22, 0.12), metallic=0.45, roughness=0.32),
}


def shade_smooth(obj):
    if obj.type != "MESH":
        return
    mesh = obj.data
    for poly in mesh.polygons:
        poly.use_smooth = True


def add_bevel(obj, width=0.025, segments=2):
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(32)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)


def new_mesh_obj(name, bm, mat, smooth=True):
    mesh = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    obj.data.materials.append(mat)
    if smooth:
        shade_smooth(obj)
    return obj


def extrude_profile_x(name, pts_yz, half_width, mat, bevel=0.045, bevel_seg=2, taper_top=0.0, taper_z_ref=0.82):
    """Create a symmetric sculpted volume from a 2D (y=forward, z=up) polygon."""
    bm = bmesh.new()
    verts = [bm.verts.new((0.0, y, z)) for (y, z) in pts_yz]
    bm.faces.new(verts)
    bm.faces.ensure_lookup_table()
    # Extrude in +X and -X cleanly by mirroring vertices
    res = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:])
    ext_verts = [e for e in res["geom"] if isinstance(e, bmesh.types.BMVert)]
    for v in verts:
        x_t = half_width
        if taper_top > 0.0 and v.co.z > taper_z_ref:
            x_t *= max(0.68, 1.0 - taper_top * (v.co.z - taper_z_ref))
        v.co.x = -x_t
    for v in ext_verts:
        x_t = half_width
        if taper_top > 0.0 and v.co.z > taper_z_ref:
            x_t *= max(0.68, 1.0 - taper_top * (v.co.z - taper_z_ref))
        v.co.x = x_t
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    obj = new_mesh_obj(name, bm, mat, smooth=True)
    if bevel > 0:
        add_bevel(obj, width=bevel, segments=bevel_seg)
    return obj


def add_box(name, size_xyz, center_xyz, mat, bevel=0.015, bevel_seg=2, rot_x=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Diagonal((*size_xyz, 1.0)))
    obj = new_mesh_obj(name, bm, mat, smooth=True)
    obj.location = Vector(center_xyz)
    obj.rotation_euler = (rot_x, 0.0, 0.0)
    if bevel > 0:
        add_bevel(obj, width=bevel, segments=bevel_seg)
    return obj


def add_cyl(name, radius, depth, center_xyz, mat, segs=20, axis="X"):
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segs,
        radius1=radius,
        radius2=radius,
        depth=depth,
    )
    if axis == "X":
        bmesh.ops.rotate(bm, verts=bm.verts[:], cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "Y"))
    elif axis == "Y":
        bmesh.ops.rotate(bm, verts=bm.verts[:], cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "X"))
    obj = new_mesh_obj(name, bm, mat, smooth=True)
    obj.location = Vector(center_xyz)
    return obj


def join_objects(objs, target_name):
    if not objs:
        return None
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    joined = bpy.context.view_layer.objects.active
    joined.name = target_name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    return joined


# --- 1. Sculpted Main Body Chassis (Malaysian Touge Hot Hatch: 4.24m L x 1.84m W x 1.38m H) ---
# Y = forward (+2.12 front, -2.12 rear), Z = up (0 ground, 1.38 roof)
lower_profile = [
    (-2.06, 0.24),
    (-1.92, 0.20),
    (-1.60, 0.20),
    (-1.52, 0.44),
    (-1.32, 0.56),
    (-1.10, 0.44),
    (-1.00, 0.19),
    (0.98, 0.19),
    (1.08, 0.44),
    (1.32, 0.56),
    (1.56, 0.44),
    (1.66, 0.20),
    (2.04, 0.22),
    (2.12, 0.36),
    (2.08, 0.58),
    (1.88, 0.72),
    (1.22, 0.80),
    (0.58, 0.84),
    (-0.85, 0.88),
    (-1.76, 0.90),
    (-2.02, 0.80),
    (-2.12, 0.52),
]
body_parts = []
chassis = extrude_profile_x("chassis_main", lower_profile, half_width=0.90, mat=mats["paint_primary"], bevel=0.06, bevel_seg=3, taper_top=0.14, taper_z_ref=0.58)
body_parts.append(chassis)

# Sculpted front & rear wide fender flares
for fy in (1.32, -1.32):
    for sx in (-1, 1):
        flare = add_cyl(f"flare_{fy}_{sx}", radius=0.41, depth=0.16, center_xyz=(sx * 0.86, fy, 0.38), mat=mats["paint_primary"], segs=18, axis="X")
        # Keep only upper arch half
        bm = bmesh.new()
        bm.from_mesh(flare.data)
        del_v = [v for v in bm.verts if v.co.z < -0.02]
        if del_v:
            bmesh.ops.delete(bm, geom=del_v, context="VERTS")
        bm.to_mesh(flare.data)
        bm.free()
        shade_smooth(flare)
        body_parts.append(flare)

# Lower aerodynamic front splitter, side skirts, and rear diffuser (trim_dark)
splitter = add_box("front_splitter", (1.84, 0.30, 0.06), (0.0, 2.08, 0.17), mats["trim_dark"], bevel=0.015)
body_parts.append(splitter)
for sx in (-1, 1):
    skirt = add_box(f"side_skirt_{sx}", (0.12, 1.98, 0.08), (sx * 0.89, 0.0, 0.18), mats["trim_dark"], bevel=0.015)
    body_parts.append(skirt)
diffuser = add_box("rear_diffuser", (1.66, 0.24, 0.14), (0.0, -2.04, 0.21), mats["trim_dark"], bevel=0.015)
body_parts.append(diffuser)
# Front grille intake recess
grille = add_box("front_grille", (1.16, 0.08, 0.24), (0.0, 2.11, 0.39), mats["trim_dark"], bevel=0.01)
body_parts.append(grille)
# Hood accent stripe / racing stripe
hood_accent = add_box("hood_accent", (0.28, 1.12, 0.025), (0.0, 1.38, 0.79), mats["paint_accent"], bevel=0.008, rot_x=-0.12)
body_parts.append(hood_accent)

# Wing mirrors
for sx in (-1, 1):
    mirror_arm = add_box(f"mirror_arm_{sx}", (0.18, 0.07, 0.05), (sx * 0.86, 0.56, 0.90), mats["trim_dark"], bevel=0.008)
    mirror_cap = add_box(f"mirror_cap_{sx}", (0.19, 0.14, 0.10), (sx * 0.95, 0.54, 0.92), mats["paint_roof"], bevel=0.025)
    body_parts.extend([mirror_arm, mirror_cap])

# Dual chrome exhaust tips
for sx in (-0.42, 0.42):
    ex = add_cyl(f"exhaust_{sx}", radius=0.055, depth=0.18, center_xyz=(sx, -2.14, 0.24), mat=mats["chrome_metal"], segs=16, axis="Y")
    body_parts.append(ex)

# Roof shell (black contrast roof)
roof_profile = [
    (-1.58, 0.88),
    (-1.42, 1.24),
    (-1.12, 1.36),
    (-0.18, 1.38),
    (0.32, 1.33),
    (0.86, 0.83),
]
roof_shell = extrude_profile_x("roof_shell", roof_profile, half_width=0.73, mat=mats["paint_roof"], bevel=0.045, bevel_seg=3, taper_top=0.22, taper_z_ref=0.90)
body_parts.append(roof_shell)

body_obj = join_objects(body_parts, "body")

# --- 2. Greenhouse / Tinted Glass Node ---
glass_parts = []
windshield = add_box("ws_front", (1.26, 0.72, 0.03), (0.0, 0.59, 1.09), mats["glass_tinted"], bevel=0.008, rot_x=-0.73)
rear_glass = add_box("ws_rear", (1.18, 0.54, 0.03), (0.0, -1.48, 1.09), mats["glass_tinted"], bevel=0.008, rot_x=1.02)
for sx in (-1, 1):
    side_win = add_box(f"win_side_{sx}", (0.03, 1.56, 0.34), (sx * 0.72, -0.34, 1.11), mats["glass_tinted"], bevel=0.008)
    glass_parts.append(side_win)
glass_parts.extend([windshield, rear_glass])
glass_obj = join_objects(glass_parts, "glass")
glass_obj.parent = body_obj

# --- 3. Rear Touge GT Spoiler / Wing ---
wing_parts = []
wing_blade = add_box("wing_blade", (1.56, 0.24, 0.045), (0.0, -1.78, 1.38), mats["paint_roof"], bevel=0.012, rot_x=0.14)
wing_parts.append(wing_blade)
for sx in (-0.78, 0.78):
    endplate = add_box(f"wing_end_{sx}", (0.03, 0.30, 0.14), (sx, -1.79, 1.37), mats["paint_accent"], bevel=0.008)
    wing_parts.append(endplate)
for sx in (-0.42, 0.42):
    strut = add_box(f"wing_strut_{sx}", (0.045, 0.10, 0.14), (sx, -1.72, 1.29), mats["trim_dark"], bevel=0.008)
    wing_parts.append(strut)
spoiler_obj = join_objects(wing_parts, "spoiler")
spoiler_obj.parent = body_obj

# --- 4. Headlights & Full-Width LED Taillight Bar ---
hl_parts = []
for sx in (-0.64, 0.64):
    hl = add_box(f"hl_{sx}", (0.34, 0.12, 0.10), (sx, 2.09, 0.59), mats["headlight_emissive"], bevel=0.018)
    hl_parts.append(hl)
headlight_obj = join_objects(hl_parts, "headLight")
headlight_obj.parent = body_obj

tl_parts = []
tl_bar = add_box("tl_bar", (1.52, 0.07, 0.075), (0.0, -2.11, 0.72), mats["taillight_emissive"], bevel=0.015)
tl_parts.append(tl_bar)
brakelight_obj = join_objects(tl_parts, "brakeLight")
brakelight_obj.parent = body_obj

# License plate mount holder
plate_obj = add_box("licensePlate", (0.50, 0.025, 0.115), (0.0, -2.125, 0.47), mats["trim_dark"], bevel=0.004)
plate_obj.parent = body_obj

# --- 5. Four Semantically Named Wheels (Centered at hub origin!) ---
def build_wheel(name, hub_xyz, side_sign):
    parts = []
    # Tire cylinder centered at origin
    tire = add_cyl(f"{name}_tire", radius=0.33, depth=0.25, center_xyz=(0, 0, 0), mat=mats["tire_rubber"], segs=24, axis="X")
    # Rim barrel
    rim = add_cyl(f"{name}_rim", radius=0.22, depth=0.26, center_xyz=(0, 0, 0), mat=mats["rim_alloy"], segs=18, axis="X")
    parts.extend([tire, rim])
    # 5 sculpted spokes on outer face
    for i in range(5):
        ang = (i / 5.0) * math.pi * 2.0
        sy = math.cos(ang) * 0.11
        sz = math.sin(ang) * 0.11
        spoke = add_box(f"{name}_sp_{i}", (0.055, 0.055, 0.18), (side_sign * 0.115, sy, sz), mats["rim_alloy"], bevel=0.006, rot_x=ang + math.pi / 2)
        parts.append(spoke)
    # Center cap
    cap = add_cyl(f"{name}_cap", radius=0.06, depth=0.05, center_xyz=(side_sign * 0.125, 0, 0), mat=mats["paint_accent"], segs=12, axis="X")
    # Brake caliper visible behind spokes
    cal = add_box(f"{name}_cal", (0.07, 0.09, 0.14), (side_sign * 0.03, 0.13, 0.05), mats["brake_caliper"], bevel=0.008)
    parts.extend([cap, cal])
    wheel = join_objects(parts, name)
    wheel.location = Vector(hub_xyz)
    return wheel


build_wheel("wheel_FL", (-0.86, 1.32, 0.33), -1)
build_wheel("wheel_FR", (0.86, 1.32, 0.33), 1)
build_wheel("wheel_RL", (-0.86, -1.32, 0.33), -1)
build_wheel("wheel_RR", (0.86, -1.32, 0.33), 1)

# Export glTF 2.0 Binary (.glb), Y-up, materials included, normals & tangents clean
bpy.ops.export_scene.gltf(
    filepath=out_path,
    export_format="GLB",
    export_yup=True,
    export_apply=True,
    export_normals=True,
    export_materials="EXPORT",
    export_cameras=False,
    export_lights=False,
    export_image_format="AUTO",
)

print(f"[build-hero-car-glb] Exported {out_path} ({os.path.getsize(out_path)} bytes)")
