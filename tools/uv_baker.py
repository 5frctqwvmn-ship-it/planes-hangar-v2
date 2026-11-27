#!/usr/bin/env python3
"""
Reusable 3D-to-UV Texture Baking Engine for Planes Hangar v2.
Rasterizes glTF/JSON triangles into UV-space 3D G-buffers (X, Y, Z, NX, NY, NZ, part_id, mask)
using exact geometric face normals, primary exterior-skin priority, and seam dilation.
"""
import json, base64, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = "/home/user/workspace/planes-hangar-v2"
MODELS = os.path.join(ROOT, "models")


def load_gltf(model_id):
    with open(os.path.join(MODELS, f"{model_id}.json")) as f:
        g = json.load(f)
    raw = base64.b64decode(g["buffers"][0]["uri"].split(",")[1])
    mat_img = {}
    for mi, m in enumerate(g.get("materials", [])):
        bct = m.get("pbrMetallicRoughness", {}).get("baseColorTexture")
        if bct is not None:
            mat_img[mi] = bct["index"]
    return g, raw, mat_img


def get_acc(g, raw, idx):
    acc = g["accessors"][idx]
    bv = g["bufferViews"][acc["bufferView"]]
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
    arr = np.frombuffer(raw, dtype=np.uint8, offset=off, count=stride * cnt).reshape(cnt, stride)
    out = np.frombuffer(arr[:, : np.dtype(ctype).itemsize * ncomp].tobytes(), dtype=ctype)
    return out.reshape(cnt, ncomp) if ncomp > 1 else out


def rasterize_gbuffer(g, raw, mat_img, img_idx, classify_fn, size=2048, primary_ids=None, wing_ids=None):
    """Rasterize every triangle using image `img_idx` into UV-space 3D G-buffer."""
    X = np.zeros((size, size), dtype=np.float32)
    Y = np.zeros((size, size), dtype=np.float32)
    Z = np.zeros((size, size), dtype=np.float32)
    NY = np.zeros((size, size), dtype=np.float32)
    NZ = np.zeros((size, size), dtype=np.float32)
    PID = np.zeros((size, size), dtype=np.uint8)
    MASK = np.zeros((size, size), dtype=np.uint8)

    primary_ids = set(primary_ids or [])
    wing_ids = set(wing_ids or [])

    for node in g.get("nodes", []):
        if "mesh" not in node:
            continue
        pid = classify_fn(node.get("name", ""))
        mesh = g["meshes"][node["mesh"]]
        for prim in mesh["primitives"]:
            mi = prim.get("material")
            if mat_img.get(mi) != img_idx:
                continue
            attrs = prim["attributes"]
            if "TEXCOORD_0" not in attrs or "POSITION" not in attrs:
                continue
            pos = get_acc(g, raw, attrs["POSITION"])
            uv = get_acc(g, raw, attrs["TEXCOORD_0"])
            nrm = get_acc(g, raw, attrs["NORMAL"]) if "NORMAL" in attrs else np.zeros_like(pos)
            idx = get_acc(g, raw, prim["indices"]) if "indices" in prim else np.arange(len(pos), dtype=np.uint32)
            tris = idx.reshape(-1, 3)

            u = np.mod(uv[:, 0], 1.0) * (size - 1)
            v = np.mod(uv[:, 1], 1.0) * (size - 1)

            for t in tris:
                i0, i1, i2 = int(t[0]), int(t[1]), int(t[2])
                u0, v0 = u[i0], v[i0]
                u1, v1 = u[i1], v[i1]
                u2, v2 = u[i2], v[i2]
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
                fn = np.cross(p1 - p0, p2 - p0)
                fn_len = float(np.linalg.norm(fn))
                if fn_len > 1e-8:
                    fn = fn / fn_len
                else:
                    fn = nrm[i0]
                sl = (slice(ymin, ymax + 1), slice(xmin, xmax + 1))

                is_primary = pid in primary_ids if primary_ids else (pid != 0)
                cur_pid = PID[sl]
                if primary_ids:
                    cur_primary = np.isin(cur_pid, list(primary_ids))
                else:
                    cur_primary = cur_pid != 0

                if pid in wing_ids:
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

    # Dilate edges by 6 pixels to prevent dark UV seam bleed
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


def load_bold_font(px, italic=False):
    cands = (
        [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-BoldOblique.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-BoldItalic.ttf",
            "/usr/share/fonts/truetype/freefont/FreeSansBoldOblique.ttf",
        ]
        if italic
        else [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
            "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf",
        ]
    )
    for p in cands:
        if os.path.exists(p):
            return ImageFont.truetype(p, px)
    return ImageFont.load_default()


def sample_plate(plate, u, v, valid):
    """Bilinear sample RGBA plate (H,W,4) float32 in [0,1] at normalized u,v in [0,1]."""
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
    out[m] = (
        plate[y0, x0] * (1 - dx) * (1 - dy)
        + plate[y0, x1] * dx * (1 - dy)
        + plate[y1, x0] * (1 - dx) * dy
        + plate[y1, x1] * dx * dy
    )
    return out


def alpha_over(dst, rgba):
    a = rgba[..., 3:4]
    return dst * (1.0 - a) + rgba[..., :3] * a


def blend_seams(col, orig_path, strength=0.25, size=2048):
    """Subtly preserve original model rivets & panel lines without muddying colors."""
    if not os.path.exists(orig_path):
        return col
    orig = Image.open(orig_path).convert("RGB").resize((size, size), Image.BILINEAR)
    arr = np.array(orig, dtype=np.float32) / 255.0
    lum = 0.299 * arr[..., 0] + 0.587 * arr[..., 1] + 0.114 * arr[..., 2]
    med = float(np.median(lum[lum > 0.05])) if (lum > 0.05).any() else 0.7
    seam = np.clip(lum / max(0.2, med), 0.70, 1.05)
    return np.clip(col * ((1.0 - strength) + strength * seam[..., None]), 0.0, 1.0)


def save_tex(col_f32, full_path, half_path=None, size_half=1024):
    u8 = np.clip(col_f32 * 255.0, 0, 255).astype(np.uint8)
    im = Image.fromarray(u8, "RGB")
    im.save(full_path, quality=93, optimize=True)
    if half_path:
        im.resize((size_half, size_half), Image.LANCZOS).save(half_path, quality=88, optimize=True)
    print(f"Saved {full_path}" + (f" & {half_path}" if half_path else ""))


def rgb(hex_str):
    h = hex_str.lstrip("#")
    return np.array([int(h[0:2], 16) / 255.0, int(h[2:4], 16) / 255.0, int(h[4:6], 16) / 255.0], dtype=np.float32)


def draw_star5(draw, cx, cy, r, fill, outline=None, width=0):
    pts = []
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.40
        pts.append((cx + rr * math.cos(ang), cy + rr * math.sin(ang)))
    draw.polygon(pts, fill=fill)
    if outline and width > 0:
        draw.line(pts + [pts[0]], fill=outline, width=width)


def draw_jolly_wrenches(draw, cx, cy, r, white=(245, 248, 252, 255), dark=(18, 22, 26, 255)):
    """Draw the iconic Planes (2013) Jolly Wrenches emblem: crossed wrenches behind stylized helmeted skull."""
    # Crossed open-end wrenches at +/- 34 deg
    for ang_deg in (-34, 34):
        ang = math.radians(ang_deg)
        ca, sa = math.cos(ang), math.sin(ang)
        def rot(lx, ly):
            return (cx + lx * ca - ly * sa, cy + lx * sa + ly * ca)
        shaft = [rot(-r * 0.92, -r * 0.11), rot(r * 0.92, -r * 0.11), rot(r * 0.92, r * 0.11), rot(-r * 0.92, r * 0.11)]
        draw.polygon(shaft, fill=white, outline=dark)
        # Wrench C-jaws at both ends
        for sx in (-1, 1):
            jc = rot(sx * r * 0.96, 0)
            jr = r * 0.24
            draw.ellipse([jc[0] - jr, jc[1] - jr, jc[0] + jr, jc[1] + jr], fill=white, outline=dark)
            # C-notch cut
            nc = rot(sx * r * 1.08, 0)
            nr = r * 0.11
            draw.ellipse([nc[0] - nr, nc[1] - nr, nc[0] + nr, nc[1] + nr], fill=dark)

    # Stylized aviator skull / helmet center
    hr = r * 0.44
    draw.ellipse([cx - hr, cy - hr * 1.05, cx + hr, cy + hr * 0.72], fill=white, outline=dark, width=max(2, int(r * 0.04)))
    # Jaw / teeth block
    draw.rounded_rectangle([cx - hr * 0.56, cy + hr * 0.35, cx + hr * 0.56, cy + hr * 0.95], radius=int(hr * 0.18), fill=white, outline=dark, width=max(2, int(r * 0.03)))
    # Aviator goggles / eye sockets
    for sx in (-1, 1):
        ex = cx + sx * hr * 0.36
        ey = cy - hr * 0.08
        er = hr * 0.26
        draw.ellipse([ex - er, ey - er * 0.85, ex + er, ey + er * 0.85], fill=dark)
    # Nose triangle
    draw.polygon([(cx, cy + hr * 0.12), (cx - hr * 0.12, cy + hr * 0.34), (cx + hr * 0.12, cy + hr * 0.34)], fill=dark)
    # Teeth lines
    for tx in (-0.28, 0.0, 0.28):
        draw.line([(cx + tx * hr, cy + hr * 0.52), (cx + tx * hr, cy + hr * 0.92)], fill=dark, width=max(2, int(r * 0.03)))
