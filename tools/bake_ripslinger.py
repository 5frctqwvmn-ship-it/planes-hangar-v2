#!/usr/bin/env python3
"""
3D-to-UV Livery Baker for Ripslinger (models/p51d.json).
Maps every pixel of p51d-look1-t{0,1,2}.jpg to its exact 3D model coordinates
(X=nose..tail, Y=bottom..top, Z=port..starboard) + mesh part name, then bakes
movie-accurate Ripslinger artwork with zero projection distortion.
Also generates p51d-look1-t3.png (green spinner + carbon prop blades with green tips)
and p51d-look1-t4.jpg (carbon-black canopy frame) and updates p51d-look1.json.
"""
import json, base64, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = "/home/user/workspace/planes-hangar-v2"
MODELS = os.path.join(ROOT, "models")
SIZE = 2048
HALF = 1024

with open(os.path.join(MODELS, "p51d.json")) as f:
    GLTF = json.load(f)
RAW = base64.b64decode(GLTF["buffers"][0]["uri"].split(",")[1])


def get_acc(idx):
    acc = GLTF["accessors"][idx]
    bv = GLTF["bufferViews"][acc["bufferView"]]
    off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    cnt = acc["count"]
    ctype = {
        5120: np.int8,
        5121: np.uint8,
        5122: np.int16,
        5123: np.uint16,
        5125: np.uint32,
        5126: np.float32,
    }[acc["componentType"]]
    ncomp = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    stride = bv.get("byteStride", np.dtype(ctype).itemsize * ncomp)
    arr = np.frombuffer(RAW, dtype=np.uint8, offset=off, count=stride * cnt).reshape(cnt, stride)
    out = np.frombuffer(arr[:, : np.dtype(ctype).itemsize * ncomp].tobytes(), dtype=ctype)
    return out.reshape(cnt, ncomp) if ncomp > 1 else out


# Map material index -> image index
MAT_IMG = {}
for mi, m in enumerate(GLTF["materials"]):
    bct = m.get("pbrMetallicRoughness", {}).get("baseColorTexture")
    if bct is not None:
        MAT_IMG[mi] = bct["index"]

# Classify nodes into semantic part IDs
PART_NAMES = [
    "other",       # 0
    "fuselage",    # 1
    "cowl",        # 2
    "wingLeft",    # 3
    "wingRight",   # 4
    "vstab",       # 5
    "hstab",       # 6
    "gear",        # 7
    "wheel",       # 8
    "exhaust",     # 9
    "canopyframe", # 10
]
PART_ID = {n: i for i, n in enumerate(PART_NAMES)}


def classify_node(name):
    lo = name.lower()
    if "wheel" in lo and "door" not in lo and "well" not in lo and "knuckle" not in lo and "oleo" not in lo and "spinle" not in lo:
        return PART_ID["wheel"]
    if "exhaust" in lo:
        return PART_ID["exhaust"]
    if "windshieldframe" in lo or "canopy" in lo or "amorglass" in lo:
        return PART_ID["canopyframe"]
    if any(k in lo for k in ("verticalstab", "rudder", "dorsal")):
        return PART_ID["vstab"]
    if any(k in lo for k in ("horizontalstabilizer", "elevator")):
        return PART_ID["hstab"]
    if any(k in lo for k in ("wingleft", "flapsleft", "aileronleft", "wingtiplightbodyleft")):
        return PART_ID["wingLeft"]
    if any(k in lo for k in ("wingright", "flapsright", "aileronright", "wingtiplightbodyright")):
        return PART_ID["wingRight"]
    if any(k in lo for k in ("gear", "strut", "scissor", "door", "pivit", "well")):
        return PART_ID["gear"]
    if "cowl" in lo:
        return PART_ID["cowl"]
    if any(k in lo for k in ("fuselage", "doghouse", "tailfaring", "coolingdoor", "oilcoolerdoor", "centerwingfairing")):
        return PART_ID["fuselage"]
    return PART_ID["other"]


def rasterize_gbuffer(img_idx, size=SIZE):
    """Rasterize every triangle using image `img_idx` into UV-space (X, Y, Z, NY, NZ, part_id, mask)."""
    X = np.zeros((size, size), dtype=np.float32)
    Y = np.zeros((size, size), dtype=np.float32)
    Z = np.zeros((size, size), dtype=np.float32)
    NY = np.zeros((size, size), dtype=np.float32)
    NZ = np.zeros((size, size), dtype=np.float32)
    PID = np.zeros((size, size), dtype=np.uint8)
    MASK = np.zeros((size, size), dtype=np.uint8)

    for node in GLTF["nodes"]:
        if "mesh" not in node:
            continue
        pid = classify_node(node.get("name", ""))
        mesh = GLTF["meshes"][node["mesh"]]
        for prim in mesh["primitives"]:
            mi = prim.get("material")
            if MAT_IMG.get(mi) != img_idx:
                continue
            attrs = prim["attributes"]
            if "TEXCOORD_0" not in attrs:
                continue
            pos = get_acc(attrs["POSITION"])
            uv = get_acc(attrs["TEXCOORD_0"])
            nrm = get_acc(attrs["NORMAL"]) if "NORMAL" in attrs else np.zeros_like(pos)
            idx = get_acc(prim["indices"]) if "indices" in prim else np.arange(len(pos), dtype=np.uint32)
            tris = idx.reshape(-1, 3)

            # glTF UV: u in [0,1] left->right, v in [0,1] top->bottom
            u = np.mod(uv[:, 0], 1.0) * (size - 1)
            v = np.mod(uv[:, 1], 1.0) * (size - 1)

            for t in tris:
                i0, i1, i2 = int(t[0]), int(t[1]), int(t[2])
                u0, v0 = u[i0], v[i0]
                u1, v1 = u[i1], v[i1]
                u2, v2 = u[i2], v[i2]
                # Only skip true UV wrap-around artifacts spanning almost the entire atlas
                if max(abs(u0 - u1), abs(u1 - u2), abs(u2 - u0)) > size * 0.92:
                    continue
                if max(abs(v0 - v1), abs(v1 - v2), abs(v2 - v0)) > size * 0.92:
                    continue

                xmin = max(0, int(math.floor(min(u0, u1, u2))))
                xmax = min(size - 1, int(math.ceil(max(u0, u1, u2))))
                ymin = max(0, int(math.floor(min(v0, v1, v2))))
                ymax = min(size - 1, int(math.ceil(max(v0, v1, v2))))
                if xmax < xmin or ymax < ymin:
                    continue

                denom = (v1 - v2) * (u0 - u2) + (u2 - u1) * (v0 - v2)
                if abs(denom) < 1e-6:
                    continue
                inv_d = 1.0 / denom

                px = np.arange(xmin, xmax + 1, dtype=np.float32)[None, :]
                py = np.arange(ymin, ymax + 1, dtype=np.float32)[:, None]

                w0 = ((v1 - v2) * (px - u2) + (u2 - u1) * (py - v2)) * inv_d
                w1 = ((v2 - v0) * (px - u2) + (u0 - u2) * (py - v2)) * inv_d
                w2 = 1.0 - w0 - w1
                inside = (w0 >= -0.01) & (w1 >= -0.01) & (w2 >= -0.01)
                if not inside.any():
                    continue

                p0, p1, p2 = pos[i0], pos[i1], pos[i2]
                # Use exact geometric face normal so top/bottom/side masks never fail on weird vertex normals
                fn = np.cross(p1 - p0, p2 - p0)
                fn_len = float(np.linalg.norm(fn))
                if fn_len > 1e-8:
                    fn = fn / fn_len
                else:
                    fn = nrm[i0]
                sl = (slice(ymin, ymax + 1), slice(xmin, xmax + 1))

                # Prefer primary exterior skins and upward-facing wing tops over gear/interior/underside overlaps
                is_primary = pid in (1, 2, 3, 4, 5, 6)
                cur_pid = PID[sl]
                cur_primary = (cur_pid >= 1) & (cur_pid <= 6)
                if pid in (3, 4):
                    # On wings, never let a downward-facing triangle overwrite an upward-facing top skin
                    overwrite = inside & (
                        (MASK[sl] == 0)
                        | (~cur_primary)
                        | ((cur_pid == pid) & ((fn[1] > NY[sl] - 0.05) | (NY[sl] < 0.1)))
                    )
                else:
                    overwrite = inside & ((MASK[sl] == 0) | (~cur_primary) | is_primary)
                if not overwrite.any():
                    continue

                X[sl][overwrite] = (w0 * p0[0] + w1 * p1[0] + w2 * p2[0])[overwrite]
                Y[sl][overwrite] = (w0 * p0[1] + w1 * p1[1] + w2 * p2[1])[overwrite]
                Z[sl][overwrite] = (w0 * p0[2] + w1 * p1[2] + w2 * p2[2])[overwrite]
                NY[sl][overwrite] = fn[1]
                NZ[sl][overwrite] = fn[2]
                PID[sl][overwrite] = pid
                MASK[sl][overwrite] = 1

    # Dilate edges by 6 pixels to prevent dark UV bleed seams
    for _ in range(6):
        empty = MASK == 0
        if not empty.any():
            break
        for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
            src_mask = np.roll(np.roll(MASK, dy, axis=0), dx, axis=1)
            fill = empty & (src_mask == 1)
            if not fill.any():
                continue
            X[fill] = np.roll(np.roll(X, dy, axis=0), dx, axis=1)[fill]
            Y[fill] = np.roll(np.roll(Y, dy, axis=0), dx, axis=1)[fill]
            Z[fill] = np.roll(np.roll(Z, dy, axis=0), dx, axis=1)[fill]
            NY[fill] = np.roll(np.roll(NY, dy, axis=0), dx, axis=1)[fill]
            NZ[fill] = np.roll(np.roll(NZ, dy, axis=0), dx, axis=1)[fill]
            PID[fill] = np.roll(np.roll(PID, dy, axis=0), dx, axis=1)[fill]
            MASK[fill] = 1
            empty = MASK == 0

    return X, Y, Z, NY, NZ, PID, MASK


def load_bold_font(px):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-BoldOblique.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-BoldItalic.ttf",
        "/usr/share/fonts/truetype/freefont/FreeSansBoldOblique.ttf",
    ]:
        if os.path.exists(p):
            return ImageFont.truetype(p, px)
    return ImageFont.load_default()


def cubic_bezier(p0, p1, p2, p3, n=24):
    t = np.linspace(0.0, 1.0, n)[:, None]
    pts = (
        ((1 - t) ** 3) * np.array(p0)
        + 3 * ((1 - t) ** 2) * t * np.array(p1)
        + 3 * (1 - t) * (t ** 2) * np.array(p2)
        + (t ** 3) * np.array(p3)
    )
    return [tuple(p) for p in pts]


def draw_flame_polygon(draw, pts, fill, outline=None, width=0):
    draw.polygon(pts, fill=fill)
    if outline and width > 0:
        draw.line(pts + [pts[0]], fill=outline, width=width, joint="curve")


def build_cowl_flame_plate():
    """High-res RGBA plate for Ripslinger's iconic orange-yellow hood/cowl flame.
    Covers X in [-2.6, -0.15] (right=nose, left=tail) and Y in [-0.25, +0.58] (top=high Y).
    """
    W, H = 1600, 640
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)

    # Coordinate helpers: u=0 is tail(-2.6), u=1 is nose(-0.15); v=0 is top(+0.58), v=1 is bot(-0.25)
    def pt(u, v):
        return (u * W, v * H)

    # Bold multi-tongue licking flame starting at nose intake (u=0.92, v=0.40) sweeping back to u=0.08
    outer_pts = (
        cubic_bezier(pt(0.92, 0.36), pt(0.84, 0.24), pt(0.65, 0.22), pt(0.45, 0.28), 24)
        + cubic_bezier(pt(0.45, 0.28), pt(0.32, 0.32), pt(0.22, 0.20), pt(0.10, 0.22), 20)  # upper lick
        + cubic_bezier(pt(0.10, 0.22), pt(0.24, 0.32), pt(0.34, 0.37), pt(0.42, 0.40), 16)
        + cubic_bezier(pt(0.42, 0.40), pt(0.25, 0.43), pt(0.14, 0.40), pt(0.04, 0.46), 20)  # long center lick
        + cubic_bezier(pt(0.04, 0.46), pt(0.22, 0.54), pt(0.36, 0.52), pt(0.46, 0.53), 16)
        + cubic_bezier(pt(0.46, 0.53), pt(0.34, 0.60), pt(0.26, 0.62), pt(0.16, 0.68), 18)  # lower lick
        + cubic_bezier(pt(0.16, 0.68), pt(0.40, 0.68), pt(0.68, 0.66), pt(0.86, 0.56), 22)
        + cubic_bezier(pt(0.86, 0.56), pt(0.95, 0.51), pt(0.96, 0.42), pt(0.92, 0.36), 14)
    )
    # Thick black outline
    draw_flame_polygon(d, outer_pts, fill=(10, 12, 14, 255), outline=(10, 12, 14, 255), width=22)
    # Deep red-orange outer flame
    draw_flame_polygon(d, outer_pts, fill=(232, 58, 0, 255))

    # Mid bright orange flame
    mid_pts = (
        cubic_bezier(pt(0.89, 0.39), pt(0.80, 0.30), pt(0.64, 0.29), pt(0.47, 0.34), 22)
        + cubic_bezier(pt(0.47, 0.34), pt(0.35, 0.37), pt(0.26, 0.29), pt(0.17, 0.29), 18)
        + cubic_bezier(pt(0.17, 0.29), pt(0.30, 0.38), pt(0.38, 0.41), pt(0.46, 0.43), 14)
        + cubic_bezier(pt(0.46, 0.43), pt(0.30, 0.46), pt(0.21, 0.44), pt(0.11, 0.48), 18)
        + cubic_bezier(pt(0.11, 0.48), pt(0.28, 0.54), pt(0.42, 0.52), pt(0.51, 0.53), 14)
        + cubic_bezier(pt(0.51, 0.53), pt(0.39, 0.58), pt(0.32, 0.60), pt(0.25, 0.63), 16)
        + cubic_bezier(pt(0.25, 0.63), pt(0.46, 0.62), pt(0.70, 0.60), pt(0.85, 0.53), 20)
        + cubic_bezier(pt(0.85, 0.53), pt(0.92, 0.49), pt(0.92, 0.43), pt(0.89, 0.39), 12)
    )
    draw_flame_polygon(d, mid_pts, fill=(255, 132, 0, 255))

    # Hot glowing yellow inner core
    core_pts = (
        cubic_bezier(pt(0.86, 0.43), pt(0.75, 0.37), pt(0.58, 0.37), pt(0.42, 0.42), 20)
        + cubic_bezier(pt(0.42, 0.42), pt(0.31, 0.45), pt(0.25, 0.45), pt(0.20, 0.47), 16)
        + cubic_bezier(pt(0.20, 0.47), pt(0.38, 0.52), pt(0.58, 0.53), pt(0.80, 0.50), 20)
        + cubic_bezier(pt(0.80, 0.50), pt(0.88, 0.48), pt(0.89, 0.45), pt(0.86, 0.43), 12)
    )
    draw_flame_polygon(d, core_pts, fill=(255, 224, 52, 255))

    # Slight glow soften inside, keep outer alpha crisp
    return np.array(im, dtype=np.float32) / 255.0


def build_rear_side_plate(side_sign):
    """High-res RGBA plate for Ripslinger's rear fuselage graphics (flames + bold #13 + RPX).
    Covers X in [-7.65, -3.55] and Y in [-0.52, +0.66].
    side_sign = +1 (starboard, Z>0, viewer sees nose on right: X increases left->right)
    side_sign = -1 (port, Z<0, viewer sees nose on left: we draw readable text right-side-up for viewer!)
    """
    W, H = 2400, 900
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)

    # Always draw in viewer-facing coords: u=0 is TAIL, u=1 is NOSE; v=0 is TOP, v=1 is BOTTOM.
    # For starboard (side_sign=+1), viewer looking at Z>0 sees nose on RIGHT (u=1 is right) -> normal text!
    # For port (side_sign=-1), viewer looking at Z<0 sees nose on LEFT -> we mirror text horizontally when sampling,
    # OR even cleaner: draw the plate in canonical (u_from_tail, v_from_top) and flip ONLY the text layer for port!
    def pt(u, v):
        return (u * W, v * H)

    # Sweeping fiery multi-tongue rear hot-rod flames emerging organically out of the mid-fuselage checkers
    # Front edge has jagged dynamic flame licks (NOT a rounded bullet/oval!) sweeping from u=0.90 back to u=0.03
    flame_outer = (
        cubic_bezier(pt(0.92, 0.24), pt(0.82, 0.16), pt(0.68, 0.12), pt(0.52, 0.17), 24)
        + cubic_bezier(pt(0.52, 0.17), pt(0.36, 0.22), pt(0.22, 0.10), pt(0.06, 0.16), 24)  # high sweeping upper lick
        + cubic_bezier(pt(0.06, 0.16), pt(0.20, 0.28), pt(0.30, 0.30), pt(0.40, 0.34), 18)
        + cubic_bezier(pt(0.40, 0.34), pt(0.24, 0.38), pt(0.14, 0.36), pt(0.02, 0.46), 22)  # long sharp center spear
        + cubic_bezier(pt(0.02, 0.46), pt(0.18, 0.56), pt(0.32, 0.54), pt(0.44, 0.57), 18)
        + cubic_bezier(pt(0.44, 0.57), pt(0.30, 0.67), pt(0.18, 0.68), pt(0.08, 0.78), 22)  # lower tail lick
        + cubic_bezier(pt(0.08, 0.78), pt(0.34, 0.80), pt(0.60, 0.80), pt(0.84, 0.72), 24)
        # Organic wavy/notched leading edge interlocking with the checkerboard
        + cubic_bezier(pt(0.84, 0.72), pt(0.76, 0.62), pt(0.80, 0.56), pt(0.92, 0.50), 18)
        + cubic_bezier(pt(0.92, 0.50), pt(0.80, 0.44), pt(0.78, 0.34), pt(0.92, 0.24), 18)
    )
    draw_flame_polygon(d, flame_outer, fill=(10, 12, 14, 255), outline=(10, 12, 14, 255), width=26)
    draw_flame_polygon(d, flame_outer, fill=(224, 46, 0, 255))

    # 2. Bright blazing orange mid-layer
    flame_mid = (
        cubic_bezier(pt(0.86, 0.28), pt(0.74, 0.22), pt(0.60, 0.20), pt(0.46, 0.25), 22)
        + cubic_bezier(pt(0.46, 0.25), pt(0.32, 0.29), pt(0.22, 0.22), pt(0.12, 0.25), 20)
        + cubic_bezier(pt(0.12, 0.25), pt(0.26, 0.34), pt(0.36, 0.36), pt(0.46, 0.40), 16)
        + cubic_bezier(pt(0.46, 0.40), pt(0.30, 0.44), pt(0.20, 0.43), pt(0.09, 0.49), 20)
        + cubic_bezier(pt(0.09, 0.49), pt(0.26, 0.57), pt(0.40, 0.56), pt(0.50, 0.58), 16)
        + cubic_bezier(pt(0.50, 0.58), pt(0.36, 0.66), pt(0.26, 0.67), pt(0.17, 0.72), 18)
        + cubic_bezier(pt(0.17, 0.72), pt(0.40, 0.73), pt(0.64, 0.72), pt(0.80, 0.66), 22)
        + cubic_bezier(pt(0.80, 0.66), pt(0.73, 0.58), pt(0.76, 0.52), pt(0.86, 0.48), 16)
        + cubic_bezier(pt(0.86, 0.48), pt(0.75, 0.42), pt(0.75, 0.34), pt(0.86, 0.28), 16)
    )
    draw_flame_polygon(d, flame_mid, fill=(255, 126, 0, 255))

    # 3. Hot yellow-gold inner flame highlights
    flame_hot = (
        cubic_bezier(pt(0.78, 0.36), pt(0.64, 0.30), pt(0.48, 0.32), pt(0.34, 0.39), 20)
        + cubic_bezier(pt(0.34, 0.39), pt(0.24, 0.45), pt(0.19, 0.46), pt(0.14, 0.49), 16)
        + cubic_bezier(pt(0.14, 0.49), pt(0.34, 0.57), pt(0.56, 0.62), pt(0.74, 0.58), 20)
        + cubic_bezier(pt(0.74, 0.58), pt(0.70, 0.50), pt(0.72, 0.42), pt(0.78, 0.36), 14)
    )
    draw_flame_polygon(d, flame_hot, fill=(255, 224, 48, 255))

    # 4. Crisp emerald-green speed swoosh underline beneath the flames
    swoosh = (
        cubic_bezier(pt(0.86, 0.76), pt(0.62, 0.84), pt(0.34, 0.84), pt(0.06, 0.82), 24)
        + cubic_bezier(pt(0.06, 0.82), pt(0.34, 0.89), pt(0.64, 0.90), pt(0.88, 0.82), 24)
    )
    draw_flame_polygon(d, swoosh, fill=(32, 160, 56, 255), outline=(10, 12, 14, 255), width=8)

    # 5. Bold slanted racing "13" + "RPX" badge (drawn on a separate layer so port side stays readable!)
    txt_im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    td = ImageDraw.Draw(txt_im)

    # Center "13" around u=0.52 (X ≈ -5.5), v=0.46
    cx13 = int(W * (0.50 if side_sign > 0 else 0.50))
    cy13 = int(H * 0.46)
    f13 = load_bold_font(420)
    bbox = td.textbbox((0, 0), "13", font=f13)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    tx, ty = cx13 - tw // 2 - bbox[0], cy13 - th // 2 - bbox[1]

    # Heavy carbon-black drop outline
    for ox in range(-22, 23, 4):
        for oy in range(-22, 23, 4):
            if ox * ox + oy * oy <= 22 * 22:
                td.text((tx + ox, ty + oy), "13", font=f13, fill=(10, 12, 15, 255))
    # Crisp white inner rim
    for ox in (-7, 0, 7):
        for oy in (-7, 0, 7):
            td.text((tx + ox, ty + oy), "13", font=f13, fill=(255, 248, 225, 255))
    # Fiery orange-gold gradient fill for "13"
    grad = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grad)
    for row in range(max(0, ty - 10), min(H, ty + th + 30)):
        t = np.clip((row - ty) / max(1, th), 0.0, 1.0)
        r = 255
        g = int(230 * (1 - t) + 72 * t)
        b = int(42 * (1 - t) + 6 * t)
        gd.line([(tx - 20, row), (tx + tw + 40, row)], fill=(r, g, b, 255))
    mask13 = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask13).text((tx, ty), "13", font=f13, fill=255)
    txt_im.paste(grad, (0, 0), mask13)

    # Small crisp "RPX" racing sponsor wordmark behind the 13 (towards tail u=0.23, v=0.62)
    frpx = load_bold_font(120)
    rx, ry = int(W * 0.24), int(H * 0.56)
    for ox in (-8, 0, 8):
        for oy in (-8, 0, 8):
            td.text((rx + ox, ry + oy), "RPX", font=frpx, fill=(10, 12, 14, 255))
    td.text((rx, ry), "RPX", font=frpx, fill=(52, 205, 76, 255))

    # If starboard (Z>0), viewer looking from +Z sees +X (nose) on the LEFT!
    # Wait — check 3D right-handed coordinates!
    # +X = nose, +Y = up, +Z = starboard (right wing).
    # Looking at the RIGHT side (from +Z toward -Z): +X (nose) is to the RIGHT! Wait:
    # Camera at (0, 0, +10) looking at (0,0,0) with up=(0,1,0): forward=(0,0,-1), right = forward x up = (+1, 0, 0) = +X!
    # YES! From +Z (starboard), +X (nose) is to the RIGHT! So u=0(tail)..u=1(nose) goes LEFT->RIGHT = normal text!
    # From -Z (port), camera at (0, 0, -10) looking at (0,0,0): forward=(0,0,+1), right = (-1, 0, 0) = -X (tail)!
    # So on PORT side (side_sign = -1), u=0(tail)..u=1(nose) goes RIGHT->LEFT! Therefore we flip `txt_im` horizontally
    # so when projected onto -Z it reads cleanly LEFT->RIGHT ("13", "RPX") to a viewer looking at the port side!
    if side_sign < 0:
        txt_im = txt_im.transpose(Image.FLIP_LEFT_RIGHT)

    im = Image.alpha_composite(im, txt_im)
    return np.array(im, dtype=np.float32) / 255.0


def build_vstab_flame_plate():
    """Vertical tail fin flame plate. Covers X in [-8.38, -7.28], Y in [0.28, 1.68]."""
    W, H = 900, 1100
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)

    def pt(u, v):
        return (u * W, v * H)

    # Fiery flame sweeping up-and-back across lower/mid vertical fin
    outer = (
        cubic_bezier(pt(0.95, 0.96), pt(0.86, 0.68), pt(0.68, 0.44), pt(0.44, 0.24), 22)
        + cubic_bezier(pt(0.44, 0.24), pt(0.46, 0.46), pt(0.36, 0.50), pt(0.24, 0.36), 18)
        + cubic_bezier(pt(0.24, 0.36), pt(0.26, 0.60), pt(0.18, 0.68), pt(0.06, 0.62), 18)
        + cubic_bezier(pt(0.06, 0.62), pt(0.14, 0.84), pt(0.36, 0.96), pt(0.95, 0.96), 20)
    )
    draw_flame_polygon(d, outer, fill=(10, 12, 14, 255), outline=(10, 12, 14, 255), width=18)
    draw_flame_polygon(d, outer, fill=(230, 52, 0, 255))

    mid = (
        cubic_bezier(pt(0.88, 0.94), pt(0.78, 0.70), pt(0.62, 0.52), pt(0.46, 0.38), 20)
        + cubic_bezier(pt(0.46, 0.38), pt(0.44, 0.58), pt(0.34, 0.62), pt(0.24, 0.54), 16)
        + cubic_bezier(pt(0.24, 0.54), pt(0.26, 0.78), pt(0.44, 0.92), pt(0.88, 0.94), 18)
    )
    draw_flame_polygon(d, mid, fill=(255, 140, 0, 255))

    core = (
        cubic_bezier(pt(0.80, 0.92), pt(0.68, 0.74), pt(0.56, 0.64), pt(0.46, 0.58), 16)
        + cubic_bezier(pt(0.46, 0.58), pt(0.44, 0.78), pt(0.56, 0.88), pt(0.80, 0.92), 16)
    )
    draw_flame_polygon(d, core, fill=(255, 224, 52, 255))
    return np.array(im, dtype=np.float32) / 255.0


def build_wing13_plate():
    """Port (left) upper wingtip bold orange #13 badge (matching movie & top-down diecast).
    Covers X in [-3.75, -1.95] (top=leading edge -1.95, bot=trailing edge -3.75)
    and Z in [-5.15, -3.55] (left=outer tip -5.15, right=inboard -3.55).
    """
    W, H = 900, 900
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    f = load_bold_font(440)
    bbox = d.textbbox((0, 0), "13", font=f)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    tx, ty = W // 2 - tw // 2 - bbox[0], H // 2 - th // 2 - bbox[1]

    # Black outline
    for ox in range(-20, 21, 4):
        for oy in range(-20, 21, 4):
            if ox * ox + oy * oy <= 400:
                d.text((tx + ox, ty + oy), "13", font=f, fill=(10, 12, 14, 255))
    # Yellow rim
    for ox in (-6, 0, 6):
        for oy in (-6, 0, 6):
            d.text((tx + ox, ty + oy), "13", font=f, fill=(255, 216, 46, 255))
    # Fiery orange core
    d.text((tx, ty), "13", font=f, fill=(255, 102, 0, 255))

    # Slight racing slant angle matching swept wing
    im = im.rotate(-14, resample=Image.BICUBIC, expand=False)
    return np.array(im, dtype=np.float32) / 255.0


def sample_plate(plate, u, v, valid):
    """Bilinear sample RGBA plate (H,W,4) at normalized coords u,v in [0,1]."""
    ph, pw, _ = plate.shape
    out = np.zeros(u.shape + (4,), dtype=np.float32)
    m = valid & (u >= 0.0) & (u <= 1.0) & (v >= 0.0) & (v <= 1.0)
    if not m.any():
        return out
    fx = u[m] * (pw - 1)
    fy = v[m] * (ph - 1)
    x0 = np.floor(fx).astype(np.int32)
    y0 = np.floor(fy).astype(np.int32)
    x1 = np.minimum(x0 + 1, pw - 1)
    y1 = np.minimum(y0 + 1, ph - 1)
    dx = (fx - x0)[:, None]
    dy = (fy - y0)[:, None]
    c00 = plate[y0, x0]
    c10 = plate[y0, x1]
    c01 = plate[y1, x0]
    c11 = plate[y1, x1]
    out[m] = (
        c00 * (1 - dx) * (1 - dy)
        + c10 * dx * (1 - dy)
        + c01 * (1 - dx) * dy
        + c11 * dx * dy
    )
    return out


def alpha_over(dst, rgba):
    a = rgba[..., 3:4]
    return dst * (1.0 - a) + rgba[..., :3] * a


def carbon_weave(X, Y, Z):
    """Subtle realistic 2x2 diagonal carbon-fiber twill pattern in 3D space."""
    # Scale to ~6cm weave cells so it reads crisp without aliasing
    u = X * 26.0 + Z * 26.0
    v = (Y * 26.0 - Z * 18.0) + X * 14.0
    cell = (np.sin(u) * np.sin(v))
    # Very subtle charcoal-to-jet-black carbon sheen
    base = np.zeros(X.shape + (3,), dtype=np.float32)
    base[..., 0] = 0.068 + 0.022 * cell
    base[..., 1] = 0.076 + 0.025 * cell
    base[..., 2] = 0.088 + 0.026 * cell
    return np.clip(base, 0.04, 0.14)


def metallic_green(Y):
    """Deep rich glossy Ripslinger racing green (#166c24) matching Disney's Planes stills."""
    shade = np.clip(0.84 + 0.26 * np.clip((Y + 0.4) / 1.0, 0.0, 1.0), 0.72, 1.12)
    col = np.zeros(Y.shape + (3,), dtype=np.float32)
    col[..., 0] = 0.072 * shade
    col[..., 1] = 0.415 * shade
    col[..., 2] = 0.125 * shade
    return np.clip(col, 0.0, 1.0)


def bake_texture(img_idx, cowl_flame, side_pos, side_neg, vstab_flame, wing13):
    print(f"Rasterizing G-buffer for p51d image {img_idx}...")
    X, Y, Z, NY, NZ, PID, MASK = rasterize_gbuffer(img_idx, SIZE)

    # Start with carbon-fiber black everywhere (Ripslinger is ~65% glossy carbon-black!)
    col = carbon_weave(X, Y, Z)
    grn = metallic_green(Y)

    # Identify part groups
    is_body = (PID == PART_ID["fuselage"]) | (PID == PART_ID["cowl"])
    is_wingL = PID == PART_ID["wingLeft"]
    is_wingR = PID == PART_ID["wingRight"]
    is_wing = is_wingL | is_wingR
    is_vstab = PID == PART_ID["vstab"]
    is_hstab = PID == PART_ID["hstab"]
    is_gear = PID == PART_ID["gear"]
    is_wheel = PID == PART_ID["wheel"]
    is_exhaust = PID == PART_ID["exhaust"]

    # ---------------- 1. FUSELAGE & COWL ----------------
    # Deep racing green nose/cowl sweeping back to wing root & canopy front,
    # while lower belly behind X=-2.0 and rear fuselage behind X=-3.2 are glossy carbon-black!
    green_cut = -2.85 - 0.65 * np.clip((Y + 0.35) / 1.1, 0.0, 1.0)
    # Soft diagonal sweep back along upper spine behind canopy (checker zone starts here)
    in_green_nose = is_body & (X > green_cut)
    col[in_green_nose] = grn[in_green_nose]

    # Diagonal green-and-black RACING CHECKERED BAND behind cockpit / mid-fuselage
    # Sweeps diagonally from X=-2.75 (bottom) / -3.45 (top) back to X=-4.65 (bottom) / -5.55 (top)
    chk_front = green_cut + 0.12
    chk_back = chk_front - 1.95
    in_chk = is_body & (X <= chk_front) & (X >= chk_back) & (Y > -0.42)
    # Skewed racing-flag checkerboard cells
    cu = np.floor((X - 0.38 * Y) / 0.27).astype(np.int32)
    cv = np.floor((Y + 0.22 * np.abs(Z) + 0.14 * X) / 0.24).astype(np.int32)
    chk_green = in_chk & (((cu + cv) & 1) == 0)
    col[chk_green] = grn[chk_green]

    # Crisp thin emerald-green transition pinstripe bordering the checkers on top spine
    spine_trim = is_body & (X <= chk_front + 0.06) & (X >= chk_front - 0.06) & (Y > -0.35)
    col[spine_trim] = np.array([0.16, 0.66, 0.23], dtype=np.float32)

    # Twin fiery orange-yellow HOOD / COWL FLAMES on both cheeks of the green nose!
    # Covers X in [-2.6, -0.15], Y in [-0.25, +0.58], |Z| > 0.06
    cowl_u = (X - (-2.60)) / (-0.15 - (-2.60))
    cowl_v = (0.58 - Y) / (0.58 - (-0.25))
    cowl_valid = is_body & (np.abs(Z) > 0.07) & (Y > -0.25) & (Y < 0.58)
    cf = sample_plate(cowl_flame, cowl_u, cowl_v, cowl_valid)
    col = alpha_over(col, cf)

    # Rear fuselage fiery orange-yellow FLAMES + bold #13 + RPX on both sides!
    # Covers X in [-7.65, -3.55], Y in [-0.52, +0.66]
    rear_u = (X - (-7.65)) / (-3.55 - (-7.65))
    rear_v = (0.66 - Y) / (0.66 - (-0.52))
    # Starboard side (Z > 0.08)
    sr_pos = sample_plate(side_pos, rear_u, rear_v, is_body & (Z > 0.08) & (NZ > -0.15))
    col = alpha_over(col, sr_pos)
    # Port side (Z < -0.08)
    sr_neg = sample_plate(side_neg, rear_u, rear_v, is_body & (Z < -0.08) & (NZ < 0.15))
    col = alpha_over(col, sr_neg)

    # ---------------- 2. WINGS (90% CARBON-FIBER BLACK + GREEN TIPS + ROOT CHECKERS + PORT #13) ----------------
    az = np.abs(Z)
    # Emerald-green outer wingtip accent (|Z| > 5.10)
    wing_tip_grn = is_wing & (az > 5.08)
    col[wing_tip_grn] = grn[wing_tip_grn]
    # Thin fiery-orange accent border inside the green wingtip (4.96 < |Z| <= 5.08)
    wing_tip_org = is_wing & (az > 4.96) & (az <= 5.08)
    col[wing_tip_org] = np.array([0.98, 0.42, 0.02], dtype=np.float32)

    # Sleek emerald-green leading-edge root fairing transition (|Z| < 1.35 and X > -2.35)
    wing_root_grn = is_wing & (az < 1.30) & (X > -2.25 - 0.55 * (1.30 - az))
    col[wing_root_grn] = grn[wing_root_grn]

    # Subtle green/black checkered strip continuing onto the inner wing root (matching movie & diecast!)
    wing_chk = is_wing & (az >= 0.48) & (az <= 1.78) & (X <= -2.72) & (X >= -3.88) & (NY > 0.15)
    wcu = np.floor(X / 0.26).astype(np.int32)
    wcv = np.floor(az / 0.28).astype(np.int32)
    wing_chk_g = wing_chk & (((wcu + wcv) & 1) == 0)
    col[wing_chk_g] = grn[wing_chk_g]

    # Thin emerald-green racing pinstripe along inner leading wing
    wing_pin = is_wing & (az >= 0.48) & (az <= 4.96) & (X > -2.36) & (X < -2.26) & (NY > 0.15)
    col[wing_pin] = np.array([0.11, 0.48, 0.16], dtype=np.float32)

    # Bold angled fiery-orange "13" on LEFT (port) upper wingtip ONLY (matching movie & top-down diecast!)
    w13_u = (Z - (-4.92)) / (-3.55 - (-4.92))
    w13_v = (-2.12 - X) / (-2.12 - (-3.48))
    w13_rgba = sample_plate(wing13, w13_u, w13_v, is_wingL & (NY > 0.15))
    col = alpha_over(col, w13_rgba)

    # ---------------- 3. VERTICAL TAIL FIN & RUDDER ----------------
    # Carbon-black base + fiery orange-yellow flame licking upward + emerald-green top tip cap!
    vt_u = (X - (-8.38)) / (-7.28 - (-8.38))
    vt_v = (1.68 - Y) / (1.68 - 0.28)
    vt_rgba = sample_plate(vstab_flame, vt_u, vt_v, is_vstab)
    col = alpha_over(col, vt_rgba)
    vstab_tip = is_vstab & (Y > 1.44)
    col[vstab_tip] = grn[vstab_tip]

    # ---------------- 4. HORIZONTAL STABILIZERS ----------------
    # Carbon-black with emerald-green outer tips
    hstab_tip = is_hstab & (az > 1.52)
    col[hstab_tip] = grn[hstab_tip]
    hstab_org = is_hstab & (az > 1.44) & (az <= 1.52)
    col[hstab_org] = np.array([0.98, 0.42, 0.02], dtype=np.float32)

    # ---------------- 5. LANDING GEAR, WHEELS, EXHAUSTS ----------------
    # Sleek gunmetal/carbon-black gear struts & doors
    col[is_gear] = np.array([0.10, 0.11, 0.13], dtype=np.float32)
    # Dark rubber tires with metallic gunmetal wheel hubs
    col[is_wheel] = np.array([0.09, 0.095, 0.105], dtype=np.float32)
    # Metallic dark exhaust stacks
    col[is_exhaust] = np.array([0.22, 0.20, 0.19], dtype=np.float32)

    # ---------------- 6. PRESERVE ORIGINAL PANEL SEAMS & RIVETS ----------------
    orig_path = os.path.join(MODELS, f"p51d-t{img_idx}.jpg")
    if os.path.exists(orig_path):
        orig = Image.open(orig_path).convert("RGB").resize((SIZE, SIZE), Image.BILINEAR)
        orig_arr = np.array(orig, dtype=np.float32) / 255.0
        lum = 0.299 * orig_arr[..., 0] + 0.587 * orig_arr[..., 1] + 0.114 * orig_arr[..., 2]
        # Extract dark rivets/panel lines (where lum drops below local ~0.72 grey)
        seam = np.clip(lum / 0.72, 0.62, 1.04)
        # Apply delicately so dark carbon & bright flames keep full richness while showing panel lines
        col = col * (0.68 + 0.32 * seam[..., None])

    out_u8 = np.clip(col * 255.0, 0, 255).astype(np.uint8)
    out_im = Image.fromarray(out_u8, "RGB")
    full_p = os.path.join(MODELS, f"p51d-look1-t{img_idx}.jpg")
    half_p = os.path.join(MODELS, f"p51d-look1-t{img_idx}-r.jpg")
    out_im.save(full_p, quality=93, optimize=True)
    out_im.resize((HALF, HALF), Image.LANCZOS).save(half_p, quality=88, optimize=True)
    print(f"Saved {full_p} and {half_p}")


def build_spinner_prop_and_canopy_textures():
    # t3: Spinner (bottom-right grey quadrant) -> deep metallic Ripslinger green (#1d7d2c)
    #     Prop tips (top-left yellow bar) -> vibrant emerald green (#28a83c)
    #     Prop blades (black) -> sleek carbon-black with vintage WWII Hamilton sticker removed
    t3 = Image.open(os.path.join(MODELS, "p51d-t3.png")).convert("RGBA")
    arr = np.array(t3)
    h, w, _ = arr.shape
    # Identify yellow prop tips (top-left high R, high G, low B)
    is_yellow = (arr[..., 0] > 180) & (arr[..., 1] > 180) & (arr[..., 2] < 80)
    arr[is_yellow, 0] = 36
    arr[is_yellow, 1] = 166
    arr[is_yellow, 2] = 56
    # Identify light grey spinner area (bottom-right quadrant where R,G,B > 150)
    yy, xx = np.mgrid[0:h, 0:w]
    is_spinner = (xx > w * 0.38) & (yy > h * 0.48) & (arr[..., 0] > 140) & (arr[..., 1] > 140) & (arr[..., 2] > 140)
    arr[is_spinner, 0] = 22
    arr[is_spinner, 1] = 108
    arr[is_spinner, 2] = 35
    # Remove vintage yellow/brown Hamilton Standard decal on left half of prop blades -> clean carbon black
    is_decal = (xx < w * 0.35) & (yy > h * 0.25) & ((arr[..., 0] > 35) | (arr[..., 1] > 35) | (arr[..., 2] > 35))
    arr[is_decal, 0] = 18
    arr[is_decal, 1] = 21
    arr[is_decal, 2] = 25
    # Darken the olive ring at top-right to subtle dark green rim
    is_ring = (xx > w * 0.40) & (yy < h * 0.52) & (arr[..., 1] > 25)
    arr[is_ring, 0] = 24
    arr[is_ring, 1] = 92
    arr[is_ring, 2] = 36

    t3_out = os.path.join(MODELS, "p51d-look1-t3.png")
    Image.fromarray(arr, "RGBA").save(t3_out, optimize=True)
    print(f"Saved {t3_out}")

    # t4: Canopy frame & bows -> glossy carbon-black (#121519)
    t4 = Image.open(os.path.join(MODELS, "p51d-t4.jpg")).convert("RGB")
    t4_arr = np.full((t4.height, t4.width, 3), (18, 21, 25), dtype=np.uint8)
    t4_im = Image.fromarray(t4_arr, "RGB")
    t4_full = os.path.join(MODELS, "p51d-look1-t4.jpg")
    t4_half = os.path.join(MODELS, "p51d-look1-t4-r.jpg")
    t4_im.save(t4_full, quality=90, optimize=True)
    t4_im.resize((t4.width // 2, t4.height // 2), Image.LANCZOS).save(t4_half, quality=85, optimize=True)
    print(f"Saved {t4_full} and {t4_half}")

    # Update p51d-look1.json to use all custom look1 textures
    look1 = {
        "lookOf": "p51d.json",
        "images": [
            {"uri": "p51d-look1-t0.jpg"},
            {"uri": "p51d-look1-t1.jpg"},
            {"uri": "p51d-look1-t2.jpg"},
            {"uri": "p51d-look1-t3.png"},
            {"uri": "p51d-look1-t4.jpg"},
            {"uri": "p51d-t5.jpg"},
        ],
    }
    with open(os.path.join(MODELS, "p51d-look1.json"), "w") as f:
        json.dump(look1, f)
    print("Updated models/p51d-look1.json")


if __name__ == "__main__":
    cowl_flame = build_cowl_flame_plate()
    side_pos = build_rear_side_plate(+1)
    side_neg = build_rear_side_plate(-1)
    vstab_flame = build_vstab_flame_plate()
    wing13 = build_wing13_plate()

    for img_idx in (0, 1, 2):
        bake_texture(img_idx, cowl_flame, side_pos, side_neg, vstab_flame, wing13)
    build_spinner_prop_and_canopy_textures()
    print("DONE baking Ripslinger!")
