#!/usr/bin/env python3
"""
Batch B & C 3D-to-UV Movie-Reference Livery Baker:
  6. Skipper Riley (f4u-look1: t2, t3, t4) — WWII Navy Sea Blue, yellow tail tip, white Jolly Wrenches + #7
  7. El Chupacabra (geebee-look1: t0) — Red cowl, gold trim, white/green body, red-and-white scalloped wings, #5
  8. Ishani (longez-look1: t0) — Yellow -> saffron orange -> crimson sunrise gradient, gold henna filigree, green #6
  9. Rochelle (bonanza-look1: t0) — Pearl white front & wings, sweeping rose-pink rear & V-tail, red maple leaves, #22
 10. Leadbottom (stearman-look1: t0) — Bronze-olive fuselage, silver nose cowl, golden-yellow biplane wings
 11. Franz (aerocar-look1: t0) — Classic 1950s mint-turquoise body & wings, warm cream two-tone side panels, chrome trim
"""
import json, math, os
import numpy as np
from PIL import Image, ImageDraw
from uv_baker import (
    MODELS, load_gltf, rasterize_gbuffer, load_bold_font, sample_plate,
    alpha_over, blend_seams, save_tex, rgb, draw_star5, draw_jolly_wrenches
)

SIZE = 2048
HALF = 1024


def make_badge_plate(text_str, fill_col, rim_col, bg_col=None, bg_ring=None, size=600, italic=True, flip_x=False, font_px=380):
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx = cy = size // 2
    if bg_col is not None:
        r = int(size * 0.44)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=bg_col)
        if bg_ring is not None:
            d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=bg_ring, width=int(size * 0.055))
    f = load_bold_font(font_px, italic=italic)
    bb = d.textbbox((0, 0), text_str, font=f)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    tx, ty = cx - tw // 2 - bb[0], cy - th // 2 - bb[1]
    if rim_col is not None:
        for ox in range(-14, 15, 4):
            for oy in range(-14, 15, 4):
                if ox * ox + oy * oy <= 196:
                    d.text((tx + ox, ty + oy), text_str, font=f, fill=rim_col)
    d.text((tx, ty), text_str, font=f, fill=fill_col)
    if flip_x:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    return np.array(im, dtype=np.float32) / 255.0


def build_navy_star_bar(W=900, H=420):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    navy = (20, 42, 88, 255)
    white = (244, 247, 252, 255)
    cx, cy = W // 2, H // 2
    d.rectangle([int(W * 0.05), cy - 58, int(W * 0.95), cy + 58], fill=navy)
    d.rectangle([int(W * 0.08), cy - 38, int(W * 0.92), cy + 38], fill=white)
    r = 152
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=navy)
    draw_star5(d, cx, cy, int(r * 0.86), white)
    return np.array(im, dtype=np.float32) / 255.0


def draw_maple_leaf(d, cx, cy, r, fill, outline=None, width=4):
    pts = [
        (0, -1.0), (0.16, -0.46), (0.52, -0.64), (0.42, -0.26), (0.92, -0.28),
        (0.68, -0.02), (0.84, 0.18), (0.38, 0.22), (0.46, 0.46), (0.07, 0.38),
        (0.07, 0.95), (-0.07, 0.95), (-0.07, 0.38), (-0.46, 0.46), (-0.38, 0.22),
        (-0.84, 0.18), (-0.68, -0.02), (-0.92, -0.28), (-0.42, -0.26), (-0.52, -0.64), (-0.16, -0.46)
    ]
    poly = [(cx + px * r, cy + py * r) for px, py in pts]
    d.polygon(poly, fill=fill)
    if outline and width > 0:
        d.line(poly + [poly[0]], fill=outline, width=width)


# =============================================================================
# 6. SKIPPER RILEY (f4u-look1: t2, t3, t4)
# =============================================================================
def bake_skipper():
    print("\n--- Baking Skipper Riley (f4u-look1) ---")
    g, raw, mat_img = load_gltf("f4u")

    def cls(nm):
        lo = nm.lower()
        if "wheel" in lo:
            return 6
        if "prop" in lo or "hub" in lo:
            return 5
        if "verstab" in lo or "rudder" in lo:
            return 4
        if any(k in lo for k in ("wing", "flap", "aileron", "horstab", "elevator")):
            return 2
        if any(k in lo for k in ("fuselage", "cowling", "cowlflap", "canopy", "geardoor", "oilcool")):
            return 1
        return 7

    sea_blue = rgb("#1b3e7c")    # WWII Navy Sea Blue upper
    mid_blue = rgb("#2b5696")    # Intermediate Navy Blue sides
    pale_bot = rgb("#b8cde0")    # Pale underside belly blue-white
    jw_yel = rgb("#f5c418")      # Bright Jolly Wrenches yellow tail tip & prop tips
    white = rgb("#f4f7fb")
    dark = rgb("#171a1f")

    star_bar = build_navy_star_bar()
    jw_im = Image.new("RGBA", (700, 700), (0, 0, 0, 0))
    draw_jolly_wrenches(ImageDraw.Draw(jw_im), 350, 350, 280, white=(245, 248, 252, 255), dark=(20, 42, 86, 255))
    jw_plate = np.array(jw_im, dtype=np.float32) / 255.0
    p7_pos = make_badge_plate("7", (245, 248, 252, 255), (18, 40, 82, 255), size=512, italic=False, flip_x=False, font_px=340)
    p7_neg = make_badge_plate("7", (245, 248, 252, 255), (18, 40, 82, 255), size=512, italic=False, flip_x=True, font_px=340)

    # t2: Fuselage, cowling, center wings, vertical tail, prop, wheels
    X, Y, Z, NY, NZ, PID, _ = rasterize_gbuffer(g, raw, mat_img, 2, cls, SIZE, primary_ids={1, 2, 4}, wing_ids={2})
    is_body = PID == 1
    is_wing = PID == 2
    is_vtail = PID == 4
    is_prop = PID == 5
    is_wheel = PID == 6

    col = np.broadcast_to(sea_blue, X.shape + (3,)).copy()
    # Two-tone WWII Navy fuselage (sea blue top -> pale belly below Y=-0.22)
    col[is_body & (Y < -0.22)] = pale_bot
    col[is_body & (Y >= -0.22) & (Y < 0.08)] = mid_blue
    # Crisp white nose cowl accent ring & racing side stripe
    col[is_body & (X > -1.02) & (X < -0.82)] = white
    col[is_body & (X > -0.82) & (Y > -0.20)] = sea_blue
    # Classic white Jolly Wrenches squadron bar behind cowl (X in [-2.6, -2.35])
    col[is_body & (X < -5.85) & (X > -6.08) & (Y > -0.15)] = white
    # Vertical tail fin: sea blue with BRIGHT YELLOW top cap (matching Skipper diecast!)
    col[is_vtail] = sea_blue
    col[is_vtail & (Y > 1.88)] = jw_yel
    col[is_vtail & (Y > 1.78) & (Y <= 1.88)] = white

    # White Jolly Wrenches skull-and-wrenches emblem on nose cheeks ahead of cockpit (X in [-3.4, -2.0], Y in [-0.15, 0.72])
    ju = (X - (-3.35)) / (-2.05 - (-3.35))
    jv = (0.70 - Y) / (0.70 - (-0.15))
    col = alpha_over(col, sample_plate(jw_plate, ju, jv, is_body & (Z > 0.30)))
    col = alpha_over(col, sample_plate(jw_plate, ju, jv, is_body & (Z < -0.30)))

    # U.S. Navy star-and-bar + bold white "7" on rear fuselage sides (X in [-7.6, -6.1], Y in [-0.10, 0.75])
    su = (X - (-7.75)) / (-6.15 - (-7.75))
    sv = (0.72 - Y) / (0.72 - (-0.08))
    col = alpha_over(col, sample_plate(star_bar, su, sv, is_body & (Z > 0.20)))
    col = alpha_over(col, sample_plate(star_bar, su, sv, is_body & (Z < -0.20)))

    # Bold white "7" on both sides behind cockpit (X in [-5.75, -4.75], Y in [-0.05, 0.72])
    u7 = (X - (-5.75)) / (-4.75 - (-5.75))
    v7 = (0.72 - Y) / (0.72 - (-0.05))
    col = alpha_over(col, sample_plate(p7_pos, u7, v7, is_body & (Z > 0.25)))
    col = alpha_over(col, sample_plate(p7_neg, u7, v7, is_body & (Z < -0.25)))

    # Center gull-wings: sea blue upper, pale underside
    col[is_wing & (NY < -0.1)] = pale_bot
    # Prop blades: black with yellow tips; tires: dark rubber
    col[is_prop] = dark
    prop_r = np.sqrt(Y * Y + Z * Z)
    col[is_prop & (prop_r > 1.52)] = jw_yel
    col[is_wheel] = dark

    col = blend_seams(col, os.path.join(MODELS, "f4u-t2.jpg"), strength=0.28, size=SIZE)
    save_tex(col, os.path.join(MODELS, "f4u-look1-t2.jpg"), os.path.join(MODELS, "f4u-look1-t2-r.jpg"))

    # t3 (left outer wing + horizontal stabs) & t4 (right outer wing)
    for img_idx in (3, 4):
        Xw, Yw, Zw, NYw, _, PIDw, _ = rasterize_gbuffer(g, raw, mat_img, img_idx, cls, SIZE, primary_ids={2}, wing_ids={2})
        cw = np.where((NYw > -0.05)[..., None], sea_blue, pale_bot).astype(np.float32)
        # Subtle crisp white wingtip stripe
        cw[np.abs(Zw) > 5.72] = white
        cw[np.abs(Zw) > 5.88] = sea_blue
        # U.S. Navy star-and-bar on upper port outer wing (t3, Z in [-5.3, -3.2], X in [-4.0, -2.5])
        if img_idx == 3:
            wu = (Zw - (-5.35)) / (-3.15 - (-5.35))
            wv = (-2.45 - Xw) / (-2.45 - (-4.05))
            cw = alpha_over(cw, sample_plate(star_bar, wu, wv, (Zw < -2.4) & (Xw > -4.6) & (NYw > 0.15)))
        cw = blend_seams(cw, os.path.join(MODELS, f"f4u-t{img_idx}.jpg"), strength=0.28, size=SIZE)
        save_tex(cw, os.path.join(MODELS, f"f4u-look1-t{img_idx}.jpg"), os.path.join(MODELS, f"f4u-look1-t{img_idx}-r.jpg"))

    # Update f4u-look1.json to use all 3 custom textures
    look1 = {
        "lookOf": "f4u.json",
        "images": [
            {"uri": "f4u-t0.jpg"},
            {"uri": "f4u-t1.jpg"},
            {"uri": "f4u-look1-t2.jpg"},
            {"uri": "f4u-look1-t3.jpg"},
            {"uri": "f4u-look1-t4.jpg"},
        ],
    }
    with open(os.path.join(MODELS, "f4u-look1.json"), "w") as f:
        json.dump(look1, f)
    print("Updated models/f4u-look1.json")


# =============================================================================
# 7. EL CHUPACABRA (geebee-look1: t0) — Red cowl, gold trim, white/green body, scalloped red/white wings, #5
# =============================================================================
def bake_el_chupacabra():
    print("\n--- Baking El Chupacabra (geebee-look1) ---")
    g, raw, mat_img = load_gltf("geebee")

    def cls(nm):
        lo = nm.lower()
        if "roue" in lo:
            return 6
        if "helice" in lo:
            return 7
        if "bol" in lo:
            return 5
        if "capot" in lo:
            return 4  # red cowl
        if "cache" in lo:
            return 3  # wheel pants (red & scalloped white!)
        if any(k in lo for k in ("ailes", "aileron", "volet", "derive", "profondeur")):
            return 2  # wings & hstab
        if any(k in lo for k in ("fuselage", "direction", "tour")):
            return 1  # fuselage + vtail + canopy surround
        return 8

    X, Y, Z, NY, NZ, PID, _ = rasterize_gbuffer(g, raw, mat_img, 0, cls, SIZE, primary_ids={1, 2, 3, 4, 5}, wing_ids={2})
    is_body = PID == 1
    is_wing = PID == 2
    is_pant = PID == 3
    is_cowl = PID == 4
    is_spin = PID == 5
    is_wheel = PID == 6
    is_prop = PID == 7
    az = np.abs(Z)

    red = rgb("#d81c22")     # Fiesta crimson red
    green = rgb("#168b3b")   # Mexican flag emerald green
    white = rgb("#f6f8fa")   # Glossy pearl white
    gold = rgb("#f7c824")    # Gold-yellow border trim
    black = rgb("#15181c")
    silver = rgb("#c8ced6")

    col = np.broadcast_to(white, X.shape + (3,)).copy()

    # 1. Cowl (capot): solid fiery crimson RED + gold border ring at rear edge!
    col[is_cowl] = red
    col[is_cowl & (X < 1.65)] = gold
    col[is_cowl & (X < 1.59)] = black

    # 2. Fuselage: vibrant Mexican tricolore with pointed red lightning scallop on forward flanks + rich green upper spine & tail!
    # Forward pointed red flash sweeping from cowl (X=1.69) back along lower/mid sides
    red_tip = 0.65 + 0.55 * np.abs(Y - 0.08)
    fwd_red = is_body & (X > 1.15 - 0.75 * np.exp(-((Y - 0.10) ** 2) / 0.14))
    col[fwd_red] = red
    # Gold border outlining the red flash
    fwd_gold = is_body & (~fwd_red) & (X > 1.07 - 0.75 * np.exp(-((Y - 0.10) ** 2) / 0.14))
    col[fwd_gold] = gold

    # Mexican vibrant GREEN upper spine, cockpit mask surround, and tail fin!
    green_back = is_body & ((Y > 0.52) | (X < -1.10)) & (X < 0.78)
    col[green_back] = green
    # Crisp white & gold chevron band separating green rear from white mid-body
    col[is_body & (X <= -0.95) & (X > -1.12) & (Y <= 0.55)] = gold
    # Red accent stripe at top of tail rudder
    col[is_body & (X < -2.05) & (Y > 0.92)] = red
    col[is_body & (X < -2.05) & (Y > 0.86) & (Y <= 0.92)] = gold

    # 3. SCALLOPED RED-AND-WHITE WINGS (his #1 iconic diecast/movie wing design!)
    # Leading half red, trailing edge wavy scalloped white with thin gold border!
    # Main wings: X in [-0.34, 1.44], Z in [-3.82, 3.82]
    is_main_wing = is_wing & (X > -0.5)
    scallop_wave = 0.32 + 0.24 * np.abs(np.sin(az * 2.45))
    wing_red = is_main_wing & (X > scallop_wave)
    wing_gold = is_main_wing & (~wing_red) & (X > scallop_wave - 0.055)
    col[is_main_wing] = white
    col[wing_red] = red
    col[wing_gold] = gold

    # Horizontal tail: green leading edge + red/white trailing edge
    is_htail = is_wing & (X <= -0.5)
    col[is_htail] = green
    col[is_htail & (X < -1.85)] = white
    col[is_htail & (X < -2.15)] = red

    # 4. Wheel pants (cache): bright RED upper + scalloped WHITE lower + green tip!
    pant_wave = -0.82 + 0.09 * np.abs(np.sin(X * 5.2))
    col[is_pant] = white
    col[is_pant & (Y > pant_wave)] = red
    col[is_pant & (Y <= pant_wave) & (Y > pant_wave - 0.03)] = gold
    col[is_pant & (X > 1.38)] = green

    # Bold red #5 with gold & black rim on BOTH sides of rear fuselage (X in [-1.85, -0.85], Y in [-0.15, 0.65])
    # AND on vertical tail fin (X in [-2.68, -1.95], Y in [0.42, 1.15])
    p5_pos = make_badge_plate("5", (216, 28, 34, 255), (20, 22, 26, 255), bg_col=(246, 248, 250, 255), bg_ring=(247, 200, 36, 255), size=560, italic=True, flip_x=False, font_px=360)
    p5_neg = make_badge_plate("5", (216, 28, 34, 255), (20, 22, 26, 255), bg_col=(246, 248, 250, 255), bg_ring=(247, 200, 36, 255), size=560, italic=True, flip_x=True, font_px=360)
    u5 = (X - (-1.75)) / (-0.75 - (-1.75))
    v5 = (0.62 - Y) / (0.62 - (-0.18))
    col = alpha_over(col, sample_plate(p5_pos, u5, v5, is_body & (Z > 0.12)))
    col = alpha_over(col, sample_plate(p5_neg, u5, v5, is_body & (Z < -0.12)))

    # Gold 5-point star on forward red flank (X in [0.55, 1.25], Y in [-0.15, 0.45])
    st_im = Image.new("RGBA", (400, 400), (0, 0, 0, 0))
    draw_star5(ImageDraw.Draw(st_im), 200, 200, 155, (248, 204, 36, 255), outline=(18, 20, 24, 255), width=14)
    st_plate = np.array(st_im, dtype=np.float32) / 255.0
    us = (X - 0.42) / (1.12 - 0.42)
    vs = (0.45 - Y) / (0.45 - (-0.15))
    col = alpha_over(col, sample_plate(st_plate, us, vs, is_body & (Z > 0.35)))
    col = alpha_over(col, sample_plate(st_plate, us, vs, is_body & (Z < -0.35)))

    col[is_spin] = silver
    col[is_prop] = silver
    col[is_wheel] = black

    col = blend_seams(col, os.path.join(MODELS, "geebee-t0.jpg"), strength=0.20, size=SIZE)
    save_tex(col, os.path.join(MODELS, "geebee-look1-t0.jpg"), os.path.join(MODELS, "geebee-look1-t0-r.jpg"))


# =============================================================================
# 8. ISHANI (longez-look1: t0) — Yellow -> Saffron Orange -> Crimson Sunrise + Gold Filigree + Green #6
# =============================================================================
def build_gold_filigree_plate(W=1400, H=500):
    """Delicate Indian lotus/henna gold scrollwork ribbon for Ishani's wings & fuselage."""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    gold = (255, 214, 72, 235)
    deep = (152, 28, 16, 180)
    # Flowing double sine-vine + lotus petals along length
    pts_top, pts_bot = [], []
    for i in range(120):
        u = i / 119.0
        x = u * W
        y = H * 0.5 + math.sin(u * math.pi * 6.0) * H * 0.18
        pts_top.append((x, y - 10))
        pts_bot.append((x, y + 10))
    d.line(pts_top, fill=gold, width=10)
    d.line(pts_bot, fill=deep, width=6)
    # Ornate gold lotus medallions at peaks
    for k in range(1, 7):
        cx = W * (k / 7.0)
        cy = H * 0.5
        for ang in range(0, 360, 45):
            rad = math.radians(ang)
            px = cx + math.cos(rad) * 52
            py = cy + math.sin(rad) * 52
            d.ellipse([px - 18, py - 18, px + 18, py + 18], outline=gold, width=6)
        d.ellipse([cx - 26, cy - 26, cx + 26, cy + 26], fill=gold, outline=deep, width=5)
    return np.array(im, dtype=np.float32) / 255.0


def bake_ishani():
    print("\n--- Baking Ishani (longez-look1) ---")
    g, raw, mat_img = load_gltf("longez")

    def cls(nm):
        lo = nm.lower()
        if "helice" in lo or "bol" in lo:
            return 5
        if "cache" in lo or "axe" in lo:
            return 4
        if "canard" in lo or "profondeur" in lo:
            return 3
        if any(k in lo for k in ("ailes", "aileron", "direction")):
            return 2  # swept wings + winglets
        if any(k in lo for k in ("fuselage", "tourverriere")):
            return 1
        return 6

    X, Y, Z, NY, NZ, PID, _ = rasterize_gbuffer(g, raw, mat_img, 0, cls, SIZE, primary_ids={1, 2, 3, 4}, wing_ids={2, 3})
    is_body = PID == 1
    is_wing = PID == 2
    is_canard = PID == 3
    is_gear = PID == 4
    is_prop = PID == 5
    az = np.abs(Z)

    c_yel = rgb("#ffd018")   # Radiant golden-yellow nose
    c_org = rgb("#f76a14")   # Fiery saffron orange mid-section
    c_red = rgb("#c81622")   # Deep rich Indian crimson rear & winglets
    c_gold = rgb("#ffda52")  # Bright metallic gold filigree trim
    c_grn = rgb("#1c9e44")   # Signature green #6 accent

    # Smooth 3-stop sunrise gradient nose (+2.55) -> tail (-2.55)
    t = np.clip((2.45 - X) / 4.45, 0.0, 1.0)
    # Add gentle wing sweep into gradient so outer wings fade deeper into crimson!
    t_eff = np.clip(t + 0.07 * az, 0.0, 1.0)
    t1 = np.clip(t_eff / 0.45, 0.0, 1.0)[..., None]
    t2 = np.clip((t_eff - 0.45) / 0.55, 0.0, 1.0)[..., None]
    col = np.where((t_eff < 0.45)[..., None], c_yel * (1 - t1) + c_org * t1, c_org * (1 - t2) + c_red * t2).astype(np.float32)

    # Canard: golden yellow with fiery orange leading edge
    col[is_canard] = c_yel
    col[is_canard & (X > 1.84)] = c_org

    # Winglets (|Z| > 3.6): rich crimson red with gold & green leading stripe!
    wlet = is_wing & (az > 3.55)
    col[wlet] = c_red
    col[wlet & (X > -1.75 - 0.65 * Y)] = c_org
    col[wlet & (np.abs(X - (-1.75 - 0.65 * Y)) < 0.07)] = c_gold

    # Ornate gold Indian lotus filigree sweeping along both upper wings & fuselage flanks
    fil = build_gold_filigree_plate()
    # Fuselage flanks (X in [-1.3, 1.6], Y in [-0.32, 0.22])
    fu = (X - (-1.3)) / (1.6 - (-1.3))
    fv = (0.22 - Y) / (0.22 - (-0.32))
    col = alpha_over(col, sample_plate(fil, fu, fv, is_body & (az > 0.16)))
    # Upper wings filigree (az in [0.7, 3.4], X in [-1.9, -0.2])
    wu = (az - 0.7) / (3.4 - 0.7)
    wv = (-0.35 - 0.32 * az - X) / 1.05 + 0.5
    col = alpha_over(col, sample_plate(fil, wu, wv, is_wing & (az < 3.45) & (NY > 0.15)))

    # Signature green #6 with gold & white outline on rear fuselage sides AND both upper wings!
    p6_pos = make_badge_plate("6", (24, 152, 62, 255), (255, 218, 76, 255), bg_col=(255, 245, 220, 240), bg_ring=(24, 152, 62, 255), size=560, italic=True, flip_x=False, font_px=360)
    p6_neg = make_badge_plate("6", (24, 152, 62, 255), (255, 218, 76, 255), bg_col=(255, 245, 220, 240), bg_ring=(24, 152, 62, 255), size=560, italic=True, flip_x=True, font_px=360)
    p6_wing = make_badge_plate("6", (24, 152, 62, 255), (255, 218, 76, 255), size=560, italic=True, font_px=400)

    u6 = (X - (-1.45)) / (-0.45 - (-1.45))
    v6 = (0.34 - Y) / (0.34 - (-0.32))
    col = alpha_over(col, sample_plate(p6_pos, u6, v6, is_body & (Z > 0.14)))
    col = alpha_over(col, sample_plate(p6_neg, u6, v6, is_body & (Z < -0.14)))

    # Wing #6 on both upper wings (az in [1.3, 2.5])
    w6u = (az - 1.25) / (2.55 - 1.25)
    w6v = (-0.55 - 0.25 * az - X) / 1.15 + 0.5
    col = alpha_over(col, sample_plate(p6_wing, w6u, w6v, is_wing & (az > 1.1) & (az < 2.8) & (NY > 0.15)))

    # Wheel pants: crimson with gold tip; pusher prop: dark charcoal
    col[is_gear] = c_red
    col[is_gear & (X > -0.35)] = c_gold
    col[is_prop] = rgb("#1a1e24")

    col = blend_seams(col, os.path.join(MODELS, "longez-t0.jpg"), strength=0.18, size=SIZE)
    save_tex(col, os.path.join(MODELS, "longez-look1-t0.jpg"), os.path.join(MODELS, "longez-look1-t0-r.jpg"))


# =============================================================================
# 9. ROCHELLE (bonanza-look1: t0) — Pearl White Front & Wings, Rose-Pink Sweeping Rear & V-Tail, Red Maple Leaves, #22
# =============================================================================
def bake_rochelle():
    print("\n--- Baking Rochelle (bonanza-look1) ---")
    g, raw, mat_img = load_gltf("bonanza")

    def cls(nm):
        lo = nm.lower()
        if any(k in lo for k in ("lgleft", "lgright", "nosegear", "chassis", "door", "cowlpipe")) and "frontdoor" not in lo and "baggagedoor" not in lo:
            return 5
        if any(k in lo for k in ("tail", "ruddervator")):
            return 3
        if any(k in lo for k in ("wing", "aileron", "flap")):
            return 2
        if any(k in lo for k in ("fuselage", "frontdoor", "baggagedoor")):
            return 1
        return 6

    X, Y, Z, NY, NZ, PID, _ = rasterize_gbuffer(g, raw, mat_img, 0, cls, SIZE, primary_ids={1, 2, 3}, wing_ids={2, 3})
    is_body = PID == 1
    is_wing = PID == 2
    is_tail = PID == 3
    is_gear = PID == 5
    az = np.abs(Z)

    pearl = rgb("#f7f9fc")    # Glossy pearl white (front fuselage & main wings)
    pink = rgb("#e63882")     # Signature Rochelle rose-magenta pink
    soft_pink = rgb("#f59bc2") # Soft blush pink ribbon accent
    maple_red = rgb("#d41c24") # Crimson Canadian maple leaf red
    dark = rgb("#1c2026")

    col = np.broadcast_to(pearl, X.shape + (3,)).copy()

    # 1. Fuselage: Pearl white nose & cabin front sweeping smoothly into rich ROSE-PINK rear fuselage & V-tail!
    # Diagonal graceful curve from X=-3.2 (bottom) to X=-4.6 (top) + flowing pink ribbon forward along cheek
    pink_cut = -3.85 - 0.95 * np.clip((Y + 0.4) / 1.1, 0.0, 1.0)
    rear_pink = is_body & (X < pink_cut)
    col[rear_pink] = pink
    # Soft blush-pink accent border along the transition curve
    col[is_body & (X >= pink_cut) & (X < pink_cut + 0.14)] = soft_pink

    # Graceful sweeping pink racing ribbon running forward along BOTH cheeks to the nose tip!
    rib_y = -0.10 + 0.16 * np.sin((X + 3.5) * 0.65)
    in_rib = is_body & (X >= pink_cut) & (np.abs(Y - rib_y) < 0.11) & (az > 0.14)
    col[in_rib] = pink
    in_rib2 = is_body & (X >= pink_cut) & (np.abs(Y - (rib_y + 0.13)) < 0.035) & (az > 0.14)
    col[in_rib2] = soft_pink

    # 2. Solid Rose-Pink V-Tail with crisp pearl-white leading edge accent!
    col[is_tail] = pink
    col[is_tail & (X > -6.68)] = pearl

    # 3. Wings: Pearl white main wings with rose-pink wingtips & sweeping rose-pink trailing edge ribbon!
    col[is_wing] = pearl
    col[is_wing & (az > 4.15)] = pink
    col[is_wing & (X < -3.35) & (az <= 4.15)] = pink
    col[is_wing & (X >= -3.35) & (X < -3.20) & (az <= 4.15)] = soft_pink

    # 4. Crisp Red Canadian Maple Leaves on nose cheeks, rear pink fuselage, AND both upper wings!
    ml_im = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    draw_maple_leaf(ImageDraw.Draw(ml_im), 256, 256, 200, (214, 24, 34, 255), outline=(255, 255, 255, 255), width=14)
    ml_plate = np.array(ml_im, dtype=np.float32) / 255.0

    # Maple leaf on both upper wings (az in [2.3, 3.8], X in [-3.1, -1.8])
    mwu = (az - 2.35) / (3.85 - 2.35)
    mwv = (-1.85 - X) / (-1.85 - (-3.25))
    col = alpha_over(col, sample_plate(ml_plate, mwu, mwv, is_wing & (az > 2.1) & (az < 4.05) & (NY > 0.15)))

    # Maple leaf on forward fuselage cheeks (X in [-1.85, -0.85], Y in [-0.35, 0.25])
    mfu = (X - (-1.85)) / (-0.85 - (-1.85))
    mfv = (0.25 - Y) / (0.25 - (-0.35))
    col = alpha_over(col, sample_plate(ml_plate, mfu, mfv, is_body & (az > 0.22)))

    # Crisp white "22" on BOTH sides of rose-pink rear fuselage (X in [-5.85, -4.55], Y in [-0.25, 0.55])
    p22_pos = make_badge_plate("22", (255, 255, 255, 255), (156, 22, 82, 255), size=600, italic=True, flip_x=False, font_px=340)
    p22_neg = make_badge_plate("22", (255, 255, 255, 255), (156, 22, 82, 255), size=600, italic=True, flip_x=True, font_px=340)
    u22 = (X - (-5.85)) / (-4.55 - (-5.85))
    v22 = (0.55 - Y) / (0.55 - (-0.25))
    col = alpha_over(col, sample_plate(p22_pos, u22, v22, is_body & (Z > 0.12)))
    col = alpha_over(col, sample_plate(p22_neg, u22, v22, is_body & (Z < -0.12)))

    # Gear: crisp white struts & dark tires
    col[is_gear] = pearl
    col[is_gear & (Y < -0.95)] = dark

    col = blend_seams(col, os.path.join(MODELS, "bonanza-t0.jpg"), strength=0.18, size=SIZE)
    save_tex(col, os.path.join(MODELS, "bonanza-look1-t0.jpg"), os.path.join(MODELS, "bonanza-look1-t0-r.jpg"))


# =============================================================================
# 10. LEADBOTTOM (stearman-look1: t0) — Bronze-Olive Fuselage, Brushed-Silver Nose Cowl, Golden-Yellow Biplane Wings!
# =============================================================================
def bake_leadbottom():
    print("\n--- Baking Leadbottom (stearman-look1) ---")
    g, raw, mat_img = load_gltf("stearman")

    def cls(nm):
        lo = nm.lower()
        if "roue" in lo:
            return 6
        if "helice" in lo:
            return 5
        if any(k in lo for k in ("ailesh", "ailesb", "aileron", "ailes2", "profondeur")):
            return 2  # golden-yellow biplane wings & hstab!
        if any(k in lo for k in ("fuselage", "derive", "direction", "rebord", "tourvitres")):
            return 1  # bronze-olive vintage fuselage + silver nose!
        return 4  # struts, wires, landing gear

    X, Y, Z, NY, NZ, PID, _ = rasterize_gbuffer(g, raw, mat_img, 0, cls, SIZE, primary_ids={1, 2}, wing_ids={2})
    is_body = PID == 1
    is_wing = PID == 2
    is_strut = PID == 4
    is_prop = PID == 5
    is_wheel = PID == 6

    bronze = rgb("#5e5445")   # Weathered vintage olive-bronze fuselage (matching Leadbottom diecast!)
    bronze_dk = rgb("#463f34") # Darker underside belly
    silver = rgb("#c2c7cc")   # Brushed-aluminum engine cowling nose!
    yellow = rgb("#f2b818")   # Vibrant golden-yellow biplane wings & stripe!
    red_acc = rgb("#b83022")  # Vintage red pinstripe accent
    dark = rgb("#1a1c20")

    col = np.broadcast_to(bronze, X.shape + (3,)).copy()
    # Fuselage: vintage olive-bronze with darker belly & brushed silver nose cowl (X > 2.25)
    col[is_body & (Y < -0.15)] = bronze_dk
    col[is_body & (X > 2.22)] = silver
    # Vintage golden-yellow & crimson racing stripe along both sides of the bronze fuselage
    col[is_body & (X <= 2.22) & (X > -2.65) & (np.abs(Y - 0.14) < 0.085)] = yellow
    col[is_body & (X <= 2.22) & (X > -2.65) & (np.abs(Y - 0.235) < 0.024)] = red_acc
    col[is_body & (X <= 2.22) & (X > -2.65) & (np.abs(Y - 0.045) < 0.024)] = red_acc
    # Vertical tail fin: bronze with golden-yellow horizontal vintage band
    col[is_body & (X < -2.25) & (Y > 0.72) & (Y < 1.04)] = yellow

    # BOTH UPPER & LOWER BIPLANE WINGS & HORIZONTAL TAIL: vibrant golden-yellow!
    col[is_wing] = yellow
    # Subtle bronze-olive vintage wingtip trim
    col[is_wing & (np.abs(Z) > 4.68)] = bronze

    # Struts & landing gear: dark olive-bronze / gunmetal; prop: metallic silver-grey; tires: black
    col[is_strut] = bronze_dk
    col[is_prop] = rgb("#8a9096")
    col[is_wheel] = dark

    col = blend_seams(col, os.path.join(MODELS, "stearman-t0.jpg"), strength=0.25, size=SIZE)
    save_tex(col, os.path.join(MODELS, "stearman-look1-t0.jpg"), os.path.join(MODELS, "stearman-look1-t0-r.jpg"))


# =============================================================================
# 11. FRANZ FLIEGENHOSEN (aerocar-look1: t0) — Classic 1950s Mint-Turquoise + Warm Cream Two-Tone Panels + Chrome Trim!
# =============================================================================
def bake_franz():
    print("\n--- Baking Franz (aerocar-look1) ---")
    g, raw, mat_img = load_gltf("aerocar")

    def cls(nm):
        lo = nm.lower()
        if "cylinder" in lo:
            return 4  # wheels/tires
        if any(k in lo for k in ("wing", "aileron")):
            return 2  # folding wings
        if "tail" in lo:
            return 3  # tail boom
        if any(k in lo for k in ("carbody", "door")):
            return 1  # flying-car body
        return 5

    X, Y, Z, NY, NZ, PID, _ = rasterize_gbuffer(g, raw, mat_img, 0, cls, SIZE, primary_ids={1, 2, 3}, wing_ids={2})
    is_body = PID == 1
    is_wing = PID == 2
    is_tail = PID == 3
    is_wheel = PID == 4
    az = np.abs(Z)

    mint = rgb("#48cfa2")      # Signature Franz 1950s pastel mint-turquoise!
    mint_dk = rgb("#32a880")   # Slightly deeper mint-teal accent
    cream = rgb("#f2e3aa")     # Classic warm cream / butter-yellow two-tone lower panel!
    chrome = rgb("#dce3ea")    # Retro 1950s chrome side trim molding
    dark = rgb("#181c20")

    col = np.broadcast_to(mint, X.shape + (3,)).copy()

    # 1. Car body: Mint-turquoise upper hood/roof/fenders + WARM CREAM lower side panels sweeping gently back!
    # Two-tone swoop line along sides of car body & rear fenders (Y < -0.78 on sides)
    cream_line = -0.74 - 0.14 * np.clip((X - 0.4) / 1.8, 0.0, 1.0)
    in_cream = (is_body | is_tail) & (Y < cream_line) & (Y > -1.48) & (X > -1.2) & (X < 1.85) & (az > 0.32)
    col[in_cream] = cream
    # Crisp 1950s CHROME trim molding separating mint upper from cream lower panel!
    in_chrome = (is_body | is_tail) & (np.abs(Y - cream_line) < 0.042) & (X > -1.2) & (X < 1.95) & (az > 0.30)
    col[in_chrome] = chrome
    # Retro chrome front bumper strip along low nose
    col[is_body & (X > 2.22) & (Y < -1.15) & (Y > -1.35)] = chrome

    # 2. Folding Wings: Mint-turquoise with subtle cream leading-edge & wingtip retro accent!
    col[is_wing] = mint
    col[is_wing & (az > 4.82)] = cream
    col[is_wing & (az > 4.72) & (az <= 4.82)] = mint_dk

    # 3. Tail boom & fin: Mint-turquoise with cream lower fairing & vertical fin accent
    col[is_tail & (Y < -1.05)] = cream
    col[is_tail & (X < -3.95)] = mint_dk

    # 4. Wheels: dark rubber tires with retro chrome hubcap center
    col[is_wheel] = dark
    col[is_wheel & (az > 0.84)] = chrome

    col = blend_seams(col, os.path.join(MODELS, "aerocar-t0.jpg"), strength=0.18, size=SIZE)
    save_tex(col, os.path.join(MODELS, "aerocar-look1-t0.jpg"), os.path.join(MODELS, "aerocar-look1-t0-r.jpg"))


if __name__ == "__main__":
    bake_skipper()
    bake_el_chupacabra()
    bake_ishani()
    bake_rochelle()
    bake_leadbottom()
    bake_franz()
    print("\nALL BATCH B & C LIVERIES BAKED!")
