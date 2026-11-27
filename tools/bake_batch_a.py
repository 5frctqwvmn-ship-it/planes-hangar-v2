#!/usr/bin/env python3
"""
Batch A 3D-to-UV Movie-Reference Livery Baker:
  1. Racer Dusty Crophopper (dromader-look1)
  2. Fire Dusty (dromader-look2)
  3. Bulldog with authentic British Union Jack flag (dh88-look1)
  4. Ned (cap10-look1) & Zed (cap10-zed) — distinct color-inverted Team RPX twins, NO cowl checkers
  5. Echo & Bravo (f18-look2) — Navy tactical grey, black/yellow Jolly Wrenches twin tails, Echo red bandana brow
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


def make_badge_plate(text_str, fill_col, rim_col, bg_col=None, bg_ring=None, size=640, italic=True, flip_x=False, font_px=390):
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


# =============================================================================
# 1 & 2. DUSTY CROPHOPPER (Racer Dusty look1 & Fire Dusty look2)
# =============================================================================
def bake_dusty():
    print("\n--- Baking Dusty (look1) & Fire Dusty (look2) ---")
    g, raw, mat_img = load_gltf("dromader")

    def cls(nm):
        lo = nm.lower()
        if any(k in lo for k in ("rueda",)):
            return 5  # wheel
        if any(k in lo for k in ("aspa", "eje", "giro")):
            return 6  # prop/hub
        if any(k in lo for k in ("alas", "aleron", "flap")):
            return 2  # wing
        if any(k in lo for k in ("estabilizador", "elevador")):
            return 3  # hstab
        if any(k in lo for k in ("timon",)):
            return 4  # rudder
        if any(k in lo for k in ("fuselaje", "puerta", "bordes", "compdeposito", "bisagra", "antena")):
            return 1  # body + tail fin
        return 7  # gear/misc

    X, Y, Z, NY, NZ, PID, MASK = rasterize_gbuffer(
        g, raw, mat_img, img_idx=1, classify_fn=cls, size=SIZE,
        primary_ids={1, 2, 3, 4}, wing_ids={2, 3}
    )

    is_body = (PID == 1) | (PID == 4)
    is_wing = PID == 2
    is_hstab = PID == 3
    is_wheel = PID == 5
    is_prop = PID == 6
    is_gear = PID == 7
    az = np.abs(Z)

    # Pre-build plates
    p7_w_pos = make_badge_plate("7", (255, 255, 255, 255), (20, 62, 128, 255), size=600, italic=True, flip_x=False, font_px=420)
    p7_w_neg = make_badge_plate("7", (255, 255, 255, 255), (20, 62, 128, 255), size=600, italic=True, flip_x=True, font_px=420)
    p7_side_pos = make_badge_plate("7", (24, 118, 208, 255), (255, 255, 255, 255), bg_col=(250, 252, 255, 255), bg_ring=(24, 118, 208, 255), size=600, italic=True, flip_x=False, font_px=360)
    p7_side_neg = make_badge_plate("7", (24, 118, 208, 255), (255, 255, 255, 255), bg_col=(250, 252, 255, 255), bg_ring=(24, 118, 208, 255), size=600, italic=True, flip_x=True, font_px=360)
    p7_wing = make_badge_plate("7", (20, 24, 28, 255), (255, 255, 255, 255), bg_col=(250, 252, 255, 255), bg_ring=(24, 118, 208, 255), size=600, italic=False, font_px=370)

    p07_pos = make_badge_plate("07", (255, 255, 255, 255), (18, 20, 24, 255), size=600, italic=True, flip_x=False, font_px=340)
    p07_neg = make_badge_plate("07", (255, 255, 255, 255), (18, 20, 24, 255), size=600, italic=True, flip_x=True, font_px=340)
    p7_fside_pos = make_badge_plate("7", (224, 48, 22, 255), (255, 255, 255, 255), bg_col=(250, 252, 255, 255), bg_ring=(20, 24, 28, 255), size=600, italic=True, flip_x=False, font_px=360)
    p7_fside_neg = make_badge_plate("7", (224, 48, 22, 255), (255, 255, 255, 255), bg_col=(250, 252, 255, 255), bg_ring=(20, 24, 28, 255), size=600, italic=True, flip_x=True, font_px=360)
    p7_fwing = make_badge_plate("7", (20, 24, 28, 255), (255, 255, 255, 255), bg_col=(250, 252, 255, 255), bg_ring=(224, 48, 22, 255), size=600, italic=False, font_px=370)

    for variant in ("racer", "fire"):
        is_fire = variant == "fire"
        top_col = rgb("#df3216") if is_fire else rgb("#f25c19")   # Fire red-orange vs Racer bright orange
        stripe_col = rgb("#1a1e24") if is_fire else rgb("#2288dc") # Fire black vs Racer sky blue
        white = rgb("#f5f7fa")
        dark = rgb("#181c22")

        col = np.broadcast_to(white, X.shape + (3,)).copy()

        # Body split line: sweeping slightly up toward the vertical tail fin!
        # Nose X=+1.6 down to tail X=-6.8; cabin roof Y up to +1.67, vtail Y up to +2.71
        # Split height rises gently from Y=0.10 at nose to Y=0.52 at X=-4.6, then curves up into the tail
        t_rear = np.clip((-4.2 - X) / 2.4, 0.0, 1.0)
        split_y = 0.08 + 0.36 * np.clip((1.6 - X) / 6.0, 0.0, 1.0) + 0.55 * (t_rear ** 2)

        # Upper body, nose cowl top, cabin roof, and entire vertical tail fin -> vibrant orange / fire red-orange
        upper_body = is_body & ((Y > split_y) | (X < -5.2) | (X > 0.72))
        col[upper_body] = top_col

        # Signature swoop stripe right along the split line!
        stripe_w = 0.16 + 0.08 * t_rear
        in_stripe = is_body & (Y <= split_y + 0.04) & (Y >= split_y - stripe_w) & (X < 0.85)
        col[in_stripe] = stripe_col
        # Crisp thin white pinstripe accent between upper orange and stripe
        pin_w = is_body & (np.abs(Y - (split_y + 0.02)) < 0.032) & (X < 0.85)
        col[pin_w] = white

        # Wings: crisp glossy white base with bold orange/red-orange leading edge & outer wingtips + blue/black stripe!
        col[is_wing] = white
        # Leading edge (X > -0.10 - 0.04*az) and outer tips (az > 7.2) -> orange / fire red-orange
        wing_le = is_wing & ((X > -0.15) | (az > 7.25))
        col[wing_le] = top_col
        # Accent pinstripe behind leading edge
        wing_acc = is_wing & (X <= -0.15) & (X > -0.34) & (az <= 7.25)
        col[wing_acc] = stripe_col

        # Horizontal tail: orange/red-orange with white inner trailing accent
        col[is_hstab] = top_col
        col[is_hstab & (X < -5.85) & (az < 2.2)] = stripe_col

        # Bold #7 (or 07) on BOTH sides of the vertical tail fin (X in [-6.7, -5.3], Y in [1.15, 2.55])
        tu = (X - (-6.72)) / (-5.28 - (-6.72))
        tv = (2.52 - Y) / (2.52 - 1.15)
        t_pos = p07_pos if is_fire else p7_w_pos
        t_neg = p07_neg if is_fire else p7_w_neg
        col = alpha_over(col, sample_plate(t_pos, tu, tv, is_body & (Z >= 0.0) & (Y > 1.05)))
        col = alpha_over(col, sample_plate(t_neg, tu, tv, is_body & (Z < 0.0) & (Y > 1.05)))

        # Crisp #7 roundel on BOTH sides of mid-rear fuselage (X in [-4.55, -3.15], Y in [-0.15, 0.95])
        su = (X - (-4.55)) / (-3.15 - (-4.55))
        sv = (0.95 - Y) / (0.95 - (-0.15))
        s_pos = p7_fside_pos if is_fire else p7_side_pos
        s_neg = p7_fside_neg if is_fire else p7_side_neg
        col = alpha_over(col, sample_plate(s_pos, su, sv, is_body & (Z > 0.12)))
        col = alpha_over(col, sample_plate(s_neg, su, sv, is_body & (Z < -0.12)))

        # Crisp #7 on BOTH upper wings (az in [4.2, 6.2], X in [-1.55, -0.25])
        wu_r = (Z - 4.2) / (6.2 - 4.2)
        wu_l = (-Z - 4.2) / (6.2 - 4.2)
        wv = (-0.25 - X) / (-0.25 - (-1.55))
        wp = p7_fwing if is_fire else p7_wing
        col = alpha_over(col, sample_plate(wp, wu_r, wv, is_wing & (Z > 3.5) & (NY > 0.15)))
        col = alpha_over(col, sample_plate(wp, wu_l, wv, is_wing & (Z < -3.5) & (NY > 0.15)))

        # Wheels, prop blades, landing gear struts
        col[is_wheel] = dark
        col[is_prop] = dark
        # Spinner hub (Eje02) -> orange / red-orange!
        col[is_prop & (X > 2.46)] = top_col
        col[is_gear] = rgb("#323842") if is_fire else rgb("#2c3440")

        col = blend_seams(col, os.path.join(MODELS, "dromader-t1.jpg"), strength=0.22, size=SIZE)
        lk = "look2" if is_fire else "look1"
        save_tex(col, os.path.join(MODELS, f"dromader-{lk}-t1.jpg"), os.path.join(MODELS, f"dromader-{lk}-t1-r.jpg"))


# =============================================================================
# 3. BULLDOG (dh88-look1) — Authentic British Union Jack + Solid Red Wings & Engines
# =============================================================================
def build_union_jack_plate(W=2200, H=1100):
    """Draw a razor-sharp, movie-accurate British Union Jack flag wrapping Bulldog's nose & fuselage."""
    im = Image.new("RGBA", (W, H), (21, 50, 120, 255))  # Royal Navy Blue #153278
    d = ImageDraw.Draw(im)
    white = (246, 248, 252, 255)
    red = (212, 32, 28, 255)

    # Diagonal St. Andrew's White Cross (X) — thick crisp diagonal bands corner-to-corner
    d.line([(0, 0), (W, H)], fill=white, width=int(H * 0.24))
    d.line([(0, H), (W, 0)], fill=white, width=int(H * 0.24))

    # Diagonal St. Patrick's Red Saltire (X) — inside the white diagonals
    d.line([(0, 0), (W, H)], fill=red, width=int(H * 0.11))
    d.line([(0, H), (W, 0)], fill=red, width=int(H * 0.11))

    # Central St. George's White Fimbriated Cross (+)
    cy, cx = H // 2, int(W * 0.50)
    d.rectangle([0, cy - int(H * 0.17), W, cy + int(H * 0.17)], fill=white)
    d.rectangle([cx - int(W * 0.085), 0, cx + int(W * 0.085), H], fill=white)

    # Central St. George's Crimson Red Cross (+)
    d.rectangle([0, cy - int(H * 0.105), W, cy + int(H * 0.105)], fill=red)
    d.rectangle([cx - int(W * 0.052), 0, cx + int(W * 0.052), H], fill=red)

    return np.array(im, dtype=np.float32) / 255.0


def bake_bulldog():
    print("\n--- Baking Bulldog (dh88-look1) with authentic Union Jack ---")
    g, raw, mat_img = load_gltf("dh88")

    def cls(nm):
        lo = nm.lower()
        if "roue" in lo:
            return 6  # wheel
        if "helice" in lo:
            return 7  # prop
        if "bol" in lo:
            return 5  # spinners
        if "moteur" in lo or "cache" in lo or "echapp" in lo:
            return 4  # engine nacelles + gear doors
        if any(k in lo for k in ("ailes", "aileron", "volet")):
            return 2  # main wings
        if any(k in lo for k in ("aile2", "profondeur")):
            return 3  # horizontal tail
        if any(k in lo for k in ("fuselage", "direction", "tourvitre", "pate")):
            return 1  # fuselage + vertical tail + canopy frame
        return 8  # struts/misc

    X, Y, Z, NY, NZ, PID, MASK = rasterize_gbuffer(
        g, raw, mat_img, img_idx=0, classify_fn=cls, size=SIZE,
        primary_ids={1, 2, 3, 4, 5}, wing_ids={2, 3}
    )

    is_body = PID == 1
    is_wing = PID == 2
    is_hstab = PID == 3
    is_eng = PID == 4
    is_spin = PID == 5
    is_wheel = PID == 6
    is_prop = PID == 7
    is_gear = PID == 8

    red = rgb("#d4221c")       # Classic British racing red (wings, nacelles, spinners)
    navy = rgb("#153278")      # Royal Navy Blue (fuselage & tail)
    silver = rgb("#edf0f5")    # Crisp silver-white lower belly
    dark = rgb("#181b20")

    col = np.broadcast_to(navy, X.shape + (3,)).copy()

    # 1. SOLID BRITISH RACING RED WINGS, TWIN ENGINE NACELLES & SPINNERS (matching real movie Bulldog!)
    col[is_wing] = red
    col[is_eng] = red
    col[is_spin] = red
    # Subtle crisp white & blue racing stripe along outer side of twin engine nacelles
    eng_stripe = is_eng & (np.abs(Y - (-0.42)) < 0.055) & (X > 0.5) & (X < 3.15)
    col[eng_stripe] = silver
    eng_blue = is_eng & (np.abs(Y - (-0.42)) < 0.022) & (X > 0.5) & (X < 3.15)
    col[eng_blue] = navy

    # Horizontal tail: Royal Navy Blue with bold crimson red leading edge & white pinstripe
    col[is_hstab] = navy
    col[is_hstab & (X > -3.30)] = red
    col[is_hstab & (X <= -3.30) & (X > -3.40)] = silver

    # 2. FUSELAGE: Royal Navy Blue upper + silver-white lower belly + GIANT UNION JACK across nose & forward fuselage!
    col[is_body & (Y < -0.10)] = silver
    # Crisp thin red/white racing pin along the belly split
    col[is_body & (Y >= -0.10) & (Y < -0.04)] = red

    uj_plate = build_union_jack_plate()
    # Project Union Jack cleanly onto TOP deck of the nose (X in [0.75, 4.15], Z in [-0.44, 0.44], NY > 0.25)
    uj_top_u = (X - 0.75) / (4.15 - 0.75)
    uj_top_v = (Z - (-0.44)) / (0.44 - (-0.44))
    col = alpha_over(col, sample_plate(uj_plate, uj_top_u, uj_top_v, is_body & (X > 0.75) & (Y > 0.05) & (NY > 0.22)))

    # Project Union Jack cleanly onto BOTH forward fuselage sides (X in [0.55, 4.10], Y in [-0.08, 0.52])
    uj_side_u = (X - 0.55) / (4.10 - 0.55)
    uj_side_v = (0.52 - Y) / (0.52 - (-0.08))
    col = alpha_over(col, sample_plate(uj_plate, uj_side_u, uj_side_v, is_body & (X > 0.55) & (Y > -0.08) & (np.abs(NZ) > 0.25)))

    # Sweeping white & red Union Jack continuation rays running back along the rear fuselage sides to the tail
    rear_ray_w = is_body & (X <= 0.60) & (X > -3.15) & (np.abs(Y - (0.18 + 0.03 * X)) < 0.075) & (np.abs(Z) > 0.08)
    rear_ray_r = is_body & (X <= 0.60) & (X > -3.15) & (np.abs(Y - (0.18 + 0.03 * X)) < 0.038) & (np.abs(Z) > 0.08)
    col[rear_ray_w] = silver
    col[rear_ray_r] = red

    # Crisp bold #11 inside a white-rimmed Royal Navy roundel on BOTH sides of the rear fuselage (X in [-3.45, -2.05], Y in [-0.05, 0.62])
    b11_pos = make_badge_plate("11", (21, 50, 120, 255), None, bg_col=(246, 248, 252, 255), bg_ring=(212, 32, 28, 255), size=600, italic=False, flip_x=False, font_px=340)
    b11_neg = make_badge_plate("11", (21, 50, 120, 255), None, bg_col=(246, 248, 252, 255), bg_ring=(212, 32, 28, 255), size=600, italic=False, flip_x=True, font_px=340)
    b11_u = (X - (-3.45)) / (-2.05 - (-3.45))
    b11_v = (0.62 - Y) / (0.62 - (-0.05))
    col = alpha_over(col, sample_plate(b11_pos, b11_u, b11_v, is_body & (Z > 0.04)))
    col = alpha_over(col, sample_plate(b11_neg, b11_u, b11_v, is_body & (Z < -0.04)))

    # Crisp small #11 on BOTH sides of the vertical tail fin (X in [-4.28, -3.22], Y in [0.58, 1.38])
    t11_pos = make_badge_plate("11", (246, 248, 252, 255), (12, 28, 72, 255), size=512, italic=False, flip_x=False, font_px=300)
    t11_neg = make_badge_plate("11", (246, 248, 252, 255), (12, 28, 72, 255), size=512, italic=False, flip_x=True, font_px=300)
    t11_u = (X - (-4.28)) / (-3.22 - (-4.28))
    t11_v = (1.38 - Y) / (1.38 - 0.58)
    col = alpha_over(col, sample_plate(t11_pos, t11_u, t11_v, is_body & (Z >= 0.0) & (Y > 0.50)))
    col = alpha_over(col, sample_plate(t11_neg, t11_u, t11_v, is_body & (Z < 0.0) & (Y > 0.50)))

    # Wheels, prop blades, gear struts
    col[is_wheel] = dark
    col[is_prop] = dark
    col[is_gear] = rgb("#2b3038")

    col = blend_seams(col, os.path.join(MODELS, "dh88-t0.jpg"), strength=0.22, size=SIZE)
    save_tex(col, os.path.join(MODELS, "dh88-look1-t0.jpg"), os.path.join(MODELS, "dh88-look1-t0-r.jpg"))


# =============================================================================
# 4. NED & ZED (cap10-look1 = NED, cap10-zed = ZED) — Distinct Twins, NO Checkers!
# =============================================================================
def bake_ned_and_zed():
    print("\n--- Baking Ned (cap10-look1) & Zed (cap10-zed) — NO cowl checkers ---")
    g, raw, mat_img = load_gltf("cap10")

    def cls(nm):
        lo = nm.lower()
        if "roue" in lo:
            return 6  # wheel
        if "cone" in lo or "axehelice" in lo:
            return 5  # spinner
        if "carenage" in lo:
            return 4  # wheel pants
        if any(k in lo for k in ("ailes", "aileron", "volet")):
            return 2  # wings
        if any(k in lo for k in ("derive", "profondeur", "trimprof")):
            return 3  # tail
        if any(k in lo for k in ("fuselage", "support-canopy")):
            return 1  # fuselage
        return 7  # gear struts

    X, Y, Z, NY, NZ, PID, MASK = rasterize_gbuffer(
        g, raw, mat_img, img_idx=0, classify_fn=cls, size=SIZE,
        primary_ids={1, 2, 3, 4, 5}, wing_ids={2, 3}
    )

    is_body = PID == 1
    is_wing = PID == 2
    is_tail = PID == 3
    is_pant = PID == 4
    is_spin = PID == 5
    is_wheel = PID == 6
    is_gear = PID == 7
    az = np.abs(Z)

    green = rgb("#1ea83a")    # Team RPX bright racing green
    white = rgb("#f6f8fb")    # Glossy pure white
    black = rgb("#13161b")    # Jet carbon black
    orange = rgb("#ff6808")   # Team RPX fiery orange

    p00_pos = make_badge_plate("00", (255, 112, 12, 255), (16, 18, 22, 255), bg_col=(18, 22, 26, 255), bg_ring=(255, 112, 12, 255), size=560, italic=True, flip_x=False, font_px=310)
    p00_neg = make_badge_plate("00", (255, 112, 12, 255), (16, 18, 22, 255), bg_col=(18, 22, 26, 255), bg_ring=(255, 112, 12, 255), size=560, italic=True, flip_x=True, font_px=310)
    p0_wing = make_badge_plate("0", (255, 110, 12, 255), (16, 18, 22, 255), size=560, italic=True, font_px=380)
    p00_wing = make_badge_plate("00", (255, 110, 12, 255), (16, 18, 22, 255), size=560, italic=True, font_px=310)

    for who in ("ned", "zed"):
        is_ned = who == "ned"
        # REAL MOVIE COLOR INVERSION (confirmed from diecast photos!):
        # NED: bright GREEN nose/spinner/wheel pants + pure WHITE wings & rear fuselage
        # ZED: pure WHITE nose/spinner (with black center stripe) + bright GREEN wings & rear fuselage
        nose_col = green if is_ned else white
        wing_col = white if is_ned else green
        rear_col = white if is_ned else green

        col = np.broadcast_to(rear_col, X.shape + (3,)).copy()

        # Fuselage: clean curved diagonal split between nose color and rear color (NO CHECKERS!)
        split_x = 0.28 + 0.45 * Y
        in_nose = is_body & (X > split_x)
        col[in_nose] = nose_col
        # Sleek jet-black lower chin & dorsal/side speed band
        col[is_body & (Y < -0.22)] = black
        # Bold jet-black + fiery orange Team RPX dynamic side swoosh sweeping back from nose to tail
        swoosh_y = -0.02 + 0.08 * np.sin((X + 1.2) * 0.9) - 0.03 * X
        in_blk_band = is_body & (np.abs(Y - swoosh_y) < 0.12) & (X < 1.55) & (X > -3.55)
        in_org_band = is_body & (np.abs(Y - (swoosh_y + 0.055)) < 0.048) & (X < 1.55) & (X > -3.55)
        col[in_blk_band] = black
        col[in_org_band] = orange

        # Zed gets a sharp black racing hood stripe along the top of his white nose (matching diecast photo!)
        if not is_ned:
            col[is_body & (X > 0.25) & (Y > 0.10) & (az < 0.16)] = black
            col[is_body & (X > 0.25) & (Y > 0.10) & (az >= 0.16) & (az < 0.21)] = green

        # Vertical tail fin (part of fuselage above Y=0.35, X < -2.6): black rear with orange & green/white stripes
        vtail = is_body & (X < -2.65) & (Y > 0.25)
        col[vtail] = black
        col[vtail & (Y > 0.72)] = orange
        col[vtail & (X > -3.15) & (Y <= 0.72)] = nose_col

        # Wings: wing_col (WHITE for Ned, GREEN for Zed) with JET-BLACK leading edge & fiery orange wingtip accents!
        col[is_wing] = wing_col
        col[is_wing & (X > 0.14)] = black
        col[is_wing & (az > 3.55)] = orange
        col[is_wing & (az > 3.35) & (az <= 3.55)] = black

        # Bold orange "0" (Ned) / "00" (Zed) on port upper wingtip (matching movie & diecast!)
        wu = (-Z - 2.35) / (3.45 - 2.35)
        wv = (0.12 - X) / (0.12 - (-0.88))
        col = alpha_over(col, sample_plate(p0_wing if is_ned else p00_wing, wu, wv, is_wing & (Z < -2.1) & (NY > 0.15)))

        # Horizontal tail
        col[is_tail] = wing_col
        col[is_tail & (X > -3.38)] = black
        col[is_tail & (az > 1.12)] = orange

        # Spinner & wheel pants
        col[is_spin] = nose_col
        col[is_pant] = green if is_ned else black
        col[is_pant & (Y < -0.90)] = orange
        col[is_wheel] = black
        col[is_gear] = black

        # Crisp #00 Team RPX badge on BOTH rear fuselage sides (X in [-2.65, -1.65], Y in [-0.14, 0.34])
        bu = (X - (-2.65)) / (-1.65 - (-2.65))
        bv = (0.34 - Y) / (0.34 - (-0.14))
        col = alpha_over(col, sample_plate(p00_pos, bu, bv, is_body & (Z > 0.08)))
        col = alpha_over(col, sample_plate(p00_neg, bu, bv, is_body & (Z < -0.08)))

        col = blend_seams(col, os.path.join(MODELS, "cap10-t0.jpg"), strength=0.20, size=SIZE)
        if is_ned:
            save_tex(col, os.path.join(MODELS, "cap10-look1-t0.jpg"), os.path.join(MODELS, "cap10-look1-t0-r.jpg"))
        else:
            save_tex(col, os.path.join(MODELS, "cap10-zed-t0.jpg"), os.path.join(MODELS, "cap10-zed-t0-r.jpg"))


# =============================================================================
# 5. ECHO & BRAVO (f18-look2) — Tactical Navy Grey, Black/Yellow Jolly Wrenches Tails, Echo Red Bandana!
# =============================================================================
def build_navy_star_bar(W=900, H=420):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    navy = (28, 36, 46, 235)
    white = (224, 230, 236, 235)
    red = (182, 36, 36, 225)
    cx, cy = W // 2, H // 2
    # Bars
    d.rectangle([int(W * 0.06), cy - 52, int(W * 0.94), cy + 52], fill=navy)
    d.rectangle([int(W * 0.08), cy - 36, int(W * 0.92), cy + 36], fill=white)
    d.rectangle([int(W * 0.08), cy - 12, int(W * 0.92), cy + 12], fill=red)
    # Center circle + 5-point star
    r = 148
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=navy)
    draw_star5(d, cx, cy, int(r * 0.86), white)
    return np.array(im, dtype=np.float32) / 255.0


def build_jw_tail_plate():
    """High-res Jolly Wrenches emblem for the black F/A-18 twin vertical tails."""
    S = 900
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    draw_jolly_wrenches(d, S // 2, S // 2, int(S * 0.40), white=(244, 247, 252, 255), dark=(18, 22, 26, 255))
    return np.array(im, dtype=np.float32) / 255.0


def bake_echo_bravo():
    print("\n--- Baking Echo & Bravo (f18-look2) — Tactical Grey + Jolly Wrenches Tails + Red Bandana ---")
    g, raw, mat_img = load_gltf("f18")

    def cls(nm):
        lo = nm.lower()
        if "canopyframe" in lo:
            return 5  # Echo's red bandana brow frame!
        if "nosecone" in lo or "antiglar" in lo:
            return 4  # tactical charcoal nose/antiglare
        if "fin" in lo or "rudder" in lo:
            return 3  # twin vertical tails
        if any(k in lo for k in ("wing", "flap", "aileron", "stabilizer", "outboard")):
            return 2  # wings & stabs
        if any(k in lo for k in ("fuselage", "radar", "bottom", "undersid", "airbrake", "fuel", "gearflap", "miss")):
            return 1  # fuselage
        return 6

    grey_top = rgb("#8c959f")   # Tactical U.S. Navy gunship grey (upper)
    grey_bot = rgb("#b6bfc8")   # Light ghost grey (lower)
    charcoal = rgb("#323840")   # Tactical dark grey radome / antiglare
    jet_blk = rgb("#14171c")    # Matte jet black twin tails
    jw_gold = rgb("#f5c216")    # Jolly Wrenches bright yellow tail tip & accent stripe
    bandana = rgb("#d41c24")    # Echo's signature crimson-red bandana!

    star_bar = build_navy_star_bar()
    jw_emblem = build_jw_tail_plate()
    n113_pos = make_badge_plate("113", (32, 38, 46, 240), None, size=512, italic=False, flip_x=False, font_px=240)
    n113_neg = make_badge_plate("113", (32, 38, 46, 240), None, size=512, italic=False, flip_x=True, font_px=240)

    # --- t0: Wings & Horizontal Stabilizers ---
    X0, Y0, Z0, NY0, NZ0, PID0, _ = rasterize_gbuffer(g, raw, mat_img, 0, cls, SIZE, primary_ids={2}, wing_ids={2})
    col0 = np.where((NY0 > 0.0)[..., None], grey_top, grey_bot).astype(np.float32)
    # Subtle dark tactical wingtip & leading edge accent
    col0[np.abs(Z0) > 5.55] = charcoal
    # U.S. Navy star-and-bar on port upper wing (Z in [-4.5, -2.5], X in [-3.1, -1.6])
    wu = (Z0 - (-4.4)) / (-2.4 - (-4.4))
    wv = (-1.65 - X0) / (-1.65 - (-2.95))
    col0 = alpha_over(col0, sample_plate(star_bar, wu, wv, (Z0 < -2.0) & (NY0 > 0.15)))
    col0 = blend_seams(col0, os.path.join(MODELS, "f18-t0.jpg"), strength=0.30, size=SIZE)
    save_tex(col0, os.path.join(MODELS, "f18-look2-t0.jpg"), os.path.join(MODELS, "f18-look2-t0-r.jpg"))

    # --- t1: Fuselage, Nose Radome, Antiglare, & Echo's Red Bandana Canopy Frame! ---
    X1, Y1, Z1, NY1, NZ1, PID1, _ = rasterize_gbuffer(g, raw, mat_img, 1, cls, SIZE, primary_ids={1, 4, 5})
    col1 = np.where((Y1 > 0.25)[..., None], grey_top, grey_bot).astype(np.float32)
    # Dark charcoal nose cone & antiglare strip right ahead of windshield
    col1[PID1 == 4] = charcoal
    col1[(X1 > 7.75)] = charcoal
    # Subtle black/yellow Jolly Wrenches squadron flash along upper fuselage spine/strake (X in [2.0, 5.2], Y in [0.60, 0.95])
    col1[(X1 > 1.5) & (X1 < 5.0) & (Y1 > 0.72) & (Y1 < 0.84) & (np.abs(Z1) > 0.35)] = jet_blk
    col1[(X1 > 1.5) & (X1 < 5.0) & (Y1 > 0.68) & (Y1 <= 0.72) & (np.abs(Z1) > 0.35)] = jw_gold

    # ECHO'S SIGNATURE CRIMSON-RED BANDANA wrapping the upper canopy bow (`CanopyFrameOutside`, X > 4.0)!
    is_brow = (PID1 == 5) & (X1 > 3.85)
    col1[is_brow] = bandana
    col1[(PID1 == 5) & (X1 <= 3.85)] = jet_blk

    # Squadron "113" on both sides of the nose (X in [5.5, 6.8], Y in [-0.15, 0.45])
    nu = (X1 - 5.45) / (6.85 - 5.45)
    nv = (0.45 - Y1) / (0.45 - (-0.15))
    col1 = alpha_over(col1, sample_plate(n113_pos, nu, nv, (PID1 == 1) & (Z1 > 0.22)))
    col1 = alpha_over(col1, sample_plate(n113_neg, nu, nv, (PID1 == 1) & (Z1 < -0.22)))

    # U.S. Navy star-and-bar on both fuselage sides behind intakes (X in [-3.4, -1.6], Y in [-0.10, 0.55])
    su = (X1 - (-3.45)) / (-1.55 - (-3.45))
    sv = (0.55 - Y1) / (0.55 - (-0.10))
    col1 = alpha_over(col1, sample_plate(star_bar, su, sv, (PID1 == 1) & (Z1 > 0.55)))
    col1 = alpha_over(col1, sample_plate(star_bar, su, sv, (PID1 == 1) & (Z1 < -0.55)))

    col1 = blend_seams(col1, os.path.join(MODELS, "f18-t1.jpg"), strength=0.30, size=SIZE)
    save_tex(col1, os.path.join(MODELS, "f18-look2-t1.jpg"), os.path.join(MODELS, "f18-look2-t1-r.jpg"))

    # --- t2: Twin Vertical Tails — MATTE JET BLACK + GOLD-YELLOW TOP TIPS + WHITE JOLLY WRENCHES EMBLEM! ---
    X2, Y2, Z2, NY2, NZ2, PID2, _ = rasterize_gbuffer(g, raw, mat_img, 2, cls, SIZE, primary_ids={3})
    col2 = np.broadcast_to(jet_blk, X2.shape + (3,)).copy()
    # Bright Jolly Wrenches gold-yellow top cap & diagonal flash!
    col2[Y2 > 2.38] = jw_gold
    col2[(Y2 > 2.22) & (Y2 <= 2.30)] = jw_gold
    # Iconic white Jolly Wrenches skull-and-crossed-wrenches emblem on BOTH outer & inner faces of twin fins!
    # Fin X in [-6.4, -3.5], Y in [0.65, 2.25]
    ju = (X2 - (-6.25)) / (-4.15 - (-6.25))
    jv = (2.22 - Y2) / (2.22 - 0.85)
    col2 = alpha_over(col2, sample_plate(jw_emblem, ju, jv, (PID2 == 3)))
    col2 = blend_seams(col2, os.path.join(MODELS, "f18-t2.jpg"), strength=0.22, size=SIZE)
    save_tex(col2, os.path.join(MODELS, "f18-look2-t2.jpg"), os.path.join(MODELS, "f18-look2-t2-r.jpg"))

    # Update f18-look2.json so t1 ALSO loads our custom tactical grey + red bandana fuselage!
    look2 = {
        "lookOf": "f18.json",
        "images": [
            {"uri": "f18-look2-t0.jpg"},
            {"uri": "f18-look2-t1.jpg"},
            {"uri": "f18-look2-t2.jpg"},
        ],
    }
    with open(os.path.join(MODELS, "f18-look2.json"), "w") as f:
        json.dump(look2, f)
    print("Updated models/f18-look2.json")


if __name__ == "__main__":
    bake_dusty()
    bake_bulldog()
    bake_ned_and_zed()
    bake_echo_bravo()
    print("\nALL BATCH A LIVERIES BAKED!")
