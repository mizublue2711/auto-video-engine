#!/usr/bin/env python3
"""
Universal Storyboard Blueprint PDF Generator for auto-video-engine.
Reads ProjectComprehensive directly from src/data/projects/<project-id>.ts via tsx,
rasterizes SVG plates via resvg-js if needed, and outputs a 1920x1080 Cyber-Brutalist PDF.

Usage:
  python3 scripts/generate_universal_storyboard_pdf.py <project-id> [--lang vi|en|kr] [--out path/to/out.pdf]
Examples:
  python3 scripts/generate_universal_storyboard_pdf.py aniara
  python3 scripts/generate_universal_storyboard_pdf.py crabit-korea --lang vi
  python3 scripts/generate_universal_storyboard_pdf.py chai-meritz-2611 --lang kr
"""

import argparse
import json
import math
import os
import subprocess
import tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT_DIR = Path(__file__).resolve().parent.parent
PUBLIC_DIR = ROOT_DIR / "public"
RESVG_BIN = ROOT_DIR / "node_modules" / ".bin" / "resvg-js"

PAGE_W = 1920
PAGE_H = 1080

# Base Cyber-Brutalist Dark Palette
BG_DARK = (5, 5, 10)          # #05050A
SURFACE_DARK = (10, 12, 20)    # #0A0C14
CONTAINER_DARK = (13, 17, 29)  # #0D111D
BORDER_DARK = (31, 31, 46)     # #1F1F2E
EMERALD = (16, 185, 129)       # #10B981
EMERALD_DIM = (10, 26, 20)     # #0A1A14
PURPLE = (83, 34, 255)         # #5322FF
AMBER = (245, 158, 11)         # #F59E0B
TEXT_WHITE = (255, 255, 255)
TEXT_MUTED = (138, 143, 163)   # #8A8FA3
TEXT_SLATE = (203, 213, 225)   # #CBD5E1


def hex_to_rgb(hex_color: str, fallback=(0, 229, 255)):
    h = (hex_color or "").strip().lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) != 6:
        return fallback
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def dim_color(rgb, factor=0.18):
    return tuple(max(8, int(c * factor)) for c in rgb)


def load_font(candidates, size, index=0):
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size, index=index)
            except Exception:
                try:
                    return ImageFont.truetype(path, size)
                except Exception:
                    pass
    return ImageFont.load_default()


# Fonts (macOS & Linux fallbacks)
MONO_CANDIDATES = [
    "/System/Library/Fonts/Menlo.ttc",
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
]
UNICODE_CANDIDATES = [
    "/Library/Fonts/Arial Unicode.ttf",
    "/System/Library/Fonts/Supplemental/Arial Unicode.ttf",
    "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]
KR_CANDIDATES = [
    "/System/Library/Fonts/AppleSDGothicNeo.ttc",
    "/Library/Fonts/Arial Unicode.ttf",
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
]

font_mono_xs = load_font(MONO_CANDIDATES, 12)
font_mono_sm = load_font(MONO_CANDIDATES, 14)
font_mono_md = load_font(MONO_CANDIDATES, 16)

font_ui_xs = load_font(UNICODE_CANDIDATES, 13)
font_ui_sm = load_font(UNICODE_CANDIDATES, 15)
font_ui_md = load_font(UNICODE_CANDIDATES, 18)
font_ui_lg = load_font(UNICODE_CANDIDATES, 22)
font_ui_xl = load_font(UNICODE_CANDIDATES, 28)
font_ui_hero = load_font(UNICODE_CANDIDATES, 42)

font_kr_sm = load_font(KR_CANDIDATES, 14, index=4)
font_kr_md = load_font(KR_CANDIDATES, 17, index=6)


def load_project_json(project_id: str) -> dict:
    """Uses tsx to evaluate src/data/projects/<project-id>.ts and dump JSON."""
    ts_file = ROOT_DIR / "src" / "data" / "projects" / f"{project_id}.ts"
    if not ts_file.exists():
        raise FileNotFoundError(f"Không tìm thấy file dự án: {ts_file}")

    js_eval = (
        f"import * as mod from './src/data/projects/{project_id}.ts'; "
        "const data = Object.values(mod).find((v) => v && typeof v === 'object' && 'id' in v && 'productionBlueprint' in v); "
        "if (!data) { console.error('Missing ProjectComprehensive export with productionBlueprint'); process.exit(1); } "
        "console.log(JSON.stringify(data));"
    )
    proc = subprocess.run(
        ["npx", "tsx", "-e", js_eval],
        cwd=str(ROOT_DIR),
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(proc.stdout.strip().splitlines()[-1])


def pick_lang(record, lang: str, fallback="—") -> str:
    if isinstance(record, str):
        return record
    if not isinstance(record, dict):
        return fallback
    return record.get(lang) or record.get("en") or record.get("vi") or record.get("vn") or record.get("kr") or fallback


def resolve_plate_image(plate_url: str, tmp_dir: Path) -> Path | None:
    if not plate_url:
        return None
    rel = plate_url.lstrip("/")
    if rel.startswith("public/"):
        rel = rel[len("public/"):]
    src_path = PUBLIC_DIR / rel
    if not src_path.exists():
        return None

    if src_path.suffix.lower() == ".svg":
        out_png = tmp_dir / f"{src_path.stem}.png"
        if not out_png.exists():
            if not RESVG_BIN.exists():
                raise RuntimeError(f"Thiếu resvg-js tại {RESVG_BIN} để render {src_path.name}")
            subprocess.run([str(RESVG_BIN), str(src_path), str(out_png)], check=True)
        return out_png
    return src_path


def wrap_text(text: str, font, max_width: int, draw: ImageDraw.ImageDraw):
    lines = []
    for para in (text or "").split("\n"):
        if not para.strip():
            lines.append("")
            continue
        words = para.split(" ")
        cur = []
        for word in words:
            test = " ".join(cur + [word])
            bbox = draw.textbbox((0, 0), test, font=font)
            if (bbox[2] - bbox[0]) <= max_width:
                cur.append(word)
            else:
                if cur:
                    lines.append(" ".join(cur))
                    cur = [word]
                else:
                    lines.append(word)
                    cur = []
        if cur:
            lines.append(" ".join(cur))
    return lines


def draw_grid_background(draw: ImageDraw.ImageDraw, accent_rgb):
    grid_color = (14, 18, 30)
    for x in range(0, PAGE_W, 60):
        draw.line([(x, 0), (x, PAGE_H)], fill=grid_color, width=1)
    for y in range(0, PAGE_H, 60):
        draw.line([(0, y), (PAGE_W, y)], fill=grid_color, width=1)

    draw.rectangle([20, 20, PAGE_W - 20, PAGE_H - 20], outline=BORDER_DARK, width=2)
    b = 25
    for (x1, y1, x2, y2) in [
        (20, 20, 20 + b, 20), (20, 20, 20, 20 + b),
        (PAGE_W - 20 - b, 20, PAGE_W - 20, 20), (PAGE_W - 20, 20, PAGE_W - 20, 20 + b),
        (20, PAGE_H - 20, 20 + b, PAGE_H - 20), (20, PAGE_H - 20 - b, 20, PAGE_H - 20),
        (PAGE_W - 20 - b, PAGE_H - 20, PAGE_W - 20, PAGE_H - 20), (PAGE_W - 20, PAGE_H - 20 - b, PAGE_W - 20, PAGE_H - 20),
    ]:
        draw.line([(x1, y1), (x2, y2)], fill=accent_rgb, width=3)


def draw_page_header(draw, section_tag: str, title: str, telemetry: dict, page_num: int, total_pages: int, accent_rgb):
    tag_bbox = draw.textbbox((0, 0), section_tag, font=font_mono_xs)
    tag_w = (tag_bbox[2] - tag_bbox[0]) + 36

    draw.rectangle([40, 34, 40 + tag_w, 62], fill=EMERALD_DIM, outline=EMERALD, width=1)
    draw.rectangle([48, 44, 54, 52], fill=EMERALD)
    draw.text((62, 40), section_tag, font=font_mono_xs, fill=EMERALD)

    draw.text((40 + tag_w + 20, 35), title[:62], font=font_ui_lg, fill=TEXT_WHITE)

    fps = telemetry.get("fps", 24)
    res = telemetry.get("resolution", "1920x1080")
    right_txt = f"{res} @ {fps}FPS // [ PAGE {page_num:02d} OF {total_pages:02d} ]"
    rb = draw.textbbox((0, 0), right_txt, font=font_mono_xs)
    draw.text((PAGE_W - 40 - (rb[2] - rb[0]), 40), right_txt, font=font_mono_xs, fill=TEXT_MUTED)

    draw.line([(40, 72), (PAGE_W - 40, 72)], fill=accent_rgb, width=2)
    draw.line([(40, 76), (PAGE_W - 40, 76)], fill=BORDER_DARK, width=1)


def draw_page_footer(draw, project_id: str, page_num: int, total_pages: int, accent_rgb):
    draw.line([(40, PAGE_H - 50), (PAGE_W - 40, PAGE_H - 50)], fill=BORDER_DARK, width=1)
    draw.text((40, PAGE_H - 38), f"AUTO-VIDEO-ENGINE // {project_id.upper()} PRODUCTION BLUEPRINT", font=font_mono_xs, fill=TEXT_MUTED)
    url = "https://auto-video-engine.artificialcraft.space"
    ub = draw.textbbox((0, 0), url, font=font_mono_xs)
    draw.text(((PAGE_W - (ub[2] - ub[0])) // 2, PAGE_H - 38), url, font=font_mono_xs, fill=accent_rgb)
    p_str = f"PAGE {page_num:02d} / {total_pages:02d}"
    pb = draw.textbbox((0, 0), p_str, font=font_mono_xs)
    draw.text((PAGE_W - 40 - (pb[2] - pb[0]), PAGE_H - 38), p_str, font=font_mono_xs, fill=TEXT_MUTED)


def build_cover_page(project: dict, lang: str, total_pages: int, accent_rgb, accent_dim):
    img = Image.new("RGB", (PAGE_W, PAGE_H), BG_DARK)
    draw = ImageDraw.Draw(img)
    draw_grid_background(draw, accent_rgb)

    tel = project.get("telemetry", {})
    bp = project.get("productionBlueprint", {})
    scenes = bp.get("scenes", [])

    draw_page_header(draw, "SPEC 00 // MASTER BLUEPRINT", project.get("client", project["id"]), tel, 1, total_pages, accent_rgb)

    # Hero Title Block
    draw.rectangle([40, 96, PAGE_W - 40, 290], fill=SURFACE_DARK, outline=accent_rgb, width=2)
    badge = project.get("categoryBadge", "VIDEO-AS-CODE BLUEPRINT")[:48]
    badge_bbox = draw.textbbox((0, 0), badge, font=font_mono_xs)
    badge_w = (badge_bbox[2] - badge_bbox[0]) + 24
    draw.rectangle([64, 114, 64 + badge_w, 140], fill=accent_dim, outline=accent_rgb, width=1)
    draw.text((76, 120), badge, font=font_mono_xs, fill=accent_rgb)

    draw.text((64, 154), project.get("title", project["id"]), font=font_ui_hero, fill=TEXT_WHITE)
    tagline = pick_lang(project.get("tagline"), lang, "")
    draw.text((64, 210), tagline[:115], font=font_ui_md, fill=accent_rgb)
    summary_lines = wrap_text(pick_lang(project.get("heroSummary"), lang, ""), font_ui_sm, PAGE_W - 140, draw)
    for i, line in enumerate(summary_lines[:2]):
        draw.text((64, 242 + i * 20), line, font=font_ui_sm, fill=TEXT_SLATE)

    # Telemetry 6-Card Strip
    metrics = [
        ("FPS / TIMEBASE", f"{tel.get('fps', 24)} FPS"),
        ("TOTAL FRAMES", f"{tel.get('totalFrames', 0)} FRAMES"),
        ("RESOLUTION", str(tel.get("resolution", "1920x1080"))),
        ("AUDIO SPEC", str(tel.get("audioSpec", "AAC 48kHz"))),
        ("RENDER / MASTER", str(tel.get("renderTime", "N/A"))),
        ("SCENE COUNT", f"{len(scenes)} PLATES"),
    ]
    card_w = (PAGE_W - 80 - 5 * 16) // 6
    for idx, (lbl, val) in enumerate(metrics):
        cx = 40 + idx * (card_w + 16)
        cy = 310
        draw.rectangle([cx, cy, cx + card_w, cy + 74], fill=CONTAINER_DARK, outline=BORDER_DARK, width=1)
        draw.rectangle([cx, cy, cx + card_w, cy + 4], fill=accent_rgb)
        draw.text((cx + 12, cy + 14), lbl, font=font_mono_xs, fill=TEXT_MUTED)
        draw.text((cx + 12, cy + 38), val[:22], font=font_mono_sm, fill=TEXT_WHITE)

    # Dual-Track Architecture
    arch = project.get("architecture", {})
    vt = arch.get("visualTrack", {})
    ct = arch.get("codeTrack", {})
    half_w = (PAGE_W - 100) // 2
    for idx, (title_lbl, track, bar_col) in enumerate([
        (f"VISUAL TRACK // {vt.get('tool', 'AI Visual')}", vt, EMERALD),
        (f"CODE TRACK // {ct.get('tool', 'Remotion')}", ct, accent_rgb),
    ]):
        tx = 40 + idx * (half_w + 20)
        ty = 404
        draw.rectangle([tx, ty, tx + half_w, ty + 115], fill=SURFACE_DARK, outline=BORDER_DARK, width=1)
        draw.rectangle([tx, ty, tx + 5, ty + 115], fill=bar_col)
        draw.text((tx + 18, ty + 12), title_lbl, font=font_mono_sm, fill=bar_col)
        for j, line in enumerate(wrap_text(pick_lang(track.get("role"), lang, ""), font_ui_sm, half_w - 36, draw)[:3]):
            draw.text((tx + 18, ty + 38 + j * 22), line, font=font_ui_sm, fill=TEXT_SLATE)

    # Scene Index Table
    idx_y = 540
    draw.rectangle([40, idx_y, PAGE_W - 40, PAGE_H - 66], fill=SURFACE_DARK, outline=BORDER_DARK, width=1)
    draw.rectangle([40, idx_y, PAGE_W - 40, idx_y + 34], fill=accent_dim)
    draw.text((58, idx_y + 9), f"PRODUCTION SCENE MATRIX ({len(scenes)} SCENES / PLATES)", font=font_mono_sm, fill=accent_rgb)

    cols = 2 if len(scenes) > 7 else 1
    per_col = math.ceil(len(scenes) / cols) if scenes else 1
    col_w = (PAGE_W - 120) // cols
    for i, sc in enumerate(scenes[:16]):
        c = i // per_col
        r = i % per_col
        sx = 60 + c * (col_w + 20)
        sy = idx_y + 48 + r * 48
        if sy + 36 > PAGE_H - 72:
            continue
        draw.rectangle([sx, sy, sx + col_w - 20, sy + 40], fill=CONTAINER_DARK, outline=BORDER_DARK, width=1)
        tag = sc.get("tabLabel", sc.get("id", f"S{i+1:02d}"))
        sc_title = pick_lang(sc.get("title"), lang, "")
        tc = sc.get("timecode", "")
        draw.text((sx + 12, sy + 11), f"[{tag}]", font=font_mono_xs, fill=accent_rgb)
        draw.text((sx + 110, sy + 10), sc_title[:42], font=font_ui_sm, fill=TEXT_WHITE)
        tb = draw.textbbox((0, 0), tc, font=font_mono_xs)
        draw.text((sx + col_w - 32 - (tb[2] - tb[0]), sy + 11), tc, font=font_mono_xs, fill=EMERALD)

    draw_page_footer(draw, project["id"], 1, total_pages, accent_rgb)
    return img


def draw_scene_block(img, draw, y_start: int, scene: dict, lang: str, tmp_dir: Path, accent_rgb, accent_dim):
    col_w_img = 620
    col_h_img = 420
    img_x = 50
    img_y = y_start + 8

    # Left Plate Container
    draw.rectangle([img_x, img_y, img_x + col_w_img, img_y + col_h_img], fill=CONTAINER_DARK, outline=BORDER_DARK, width=1)
    draw.rectangle([img_x, img_y, img_x + col_w_img, img_y + 28], fill=accent_dim, outline=BORDER_DARK, width=1)
    draw.text((img_x + 14, img_y + 7), f"PLATE // {scene.get('tabLabel', scene.get('id', ''))}", font=font_mono_xs, fill=accent_rgb)
    ratio_tag = scene.get("ratioTag", "16:9")
    rb = draw.textbbox((0, 0), ratio_tag, font=font_mono_xs)
    draw.text((img_x + col_w_img - 12 - (rb[2] - rb[0]), img_y + 7), ratio_tag, font=font_mono_xs, fill=TEXT_MUTED)

    plate_path = resolve_plate_image(scene.get("plateImageUrl", ""), tmp_dir)
    if plate_path and plate_path.exists():
        raw = Image.open(plate_path).convert("RGBA")
        bg_plate = Image.new("RGBA", raw.size, CONTAINER_DARK + (255,))
        composited = Image.alpha_composite(bg_plate, raw).convert("RGB")
        target_w, target_h = col_w_img - 16, col_h_img - 58
        scale = min(target_w / composited.width, target_h / composited.height)
        nw, nh = max(1, int(composited.width * scale)), max(1, int(composited.height * scale))
        resized = composited.resize((nw, nh), Image.Resampling.LANCZOS)
        px = img_x + 8 + (target_w - nw) // 2
        py = img_y + 32 + (target_h - nh) // 2
        img.paste(resized, (px, py))
    else:
        draw.text((img_x + 24, img_y + col_h_img // 2), f"[MISSING PLATE: {scene.get('plateImageUrl', '')}]", font=font_mono_xs, fill=AMBER)

    draw.rectangle([img_x, img_y + col_h_img - 24, img_x + col_w_img, img_y + col_h_img], fill=(8, 10, 16), outline=BORDER_DARK, width=1)
    draw.text((img_x + 12, img_y + col_h_img - 18), scene.get("timecode", ""), font=font_mono_xs, fill=EMERALD)
    src_tag = scene.get("sourceTag", "AUTO-VIDEO-ENGINE")
    sb = draw.textbbox((0, 0), src_tag, font=font_mono_xs)
    draw.text((img_x + col_w_img - 12 - (sb[2] - sb[0]), img_y + col_h_img - 18), src_tag, font=font_mono_xs, fill=AMBER)

    # Right Specs Column
    info_x = img_x + col_w_img + 24
    info_w = PAGE_W - info_x - 50
    cur_y = img_y

    phase_tag = pick_lang(scene.get("phaseTag"), lang, "SCENE")
    draw.rectangle([info_x, cur_y, info_x + 135, cur_y + 26], fill=PURPLE)
    draw.text((info_x + 10, cur_y + 6), phase_tag[:16], font=font_mono_xs, fill=TEXT_WHITE)
    draw.text((info_x + 148, cur_y + 1), pick_lang(scene.get("title"), lang, ""), font=font_ui_lg, fill=TEXT_WHITE)
    cur_y += 36

    # Box 1: Voiceover / Dialogue
    vo = scene.get("voiceover", {}) or {}
    vo_main = vo.get("vn") or vo.get("en") or "—"
    vo_kr = vo.get("kr") or ""
    box1_h = 74 if vo_kr else 54
    draw.rectangle([info_x, cur_y, info_x + info_w, cur_y + box1_h], fill=CONTAINER_DARK, outline=BORDER_DARK, width=1)
    draw.rectangle([info_x, cur_y, info_x + 4, cur_y + box1_h], fill=accent_rgb)
    draw.text((info_x + 14, cur_y + 6), "VOICEOVER / DIALOGUE:", font=font_mono_xs, fill=accent_rgb)
    draw.text((info_x + 14, cur_y + 24), vo_main[:110], font=font_ui_sm, fill=TEXT_WHITE)
    if vo_kr:
        draw.text((info_x + 14, cur_y + 46), f"KR: {vo_kr[:105]}", font=font_kr_sm, fill=EMERALD)
    cur_y += box1_h + 10

    # Box 2: Visual Acting
    box2_h = 112
    draw.rectangle([info_x, cur_y, info_x + info_w, cur_y + box2_h], fill=SURFACE_DARK, outline=BORDER_DARK, width=1)
    draw.rectangle([info_x, cur_y, info_x + 4, cur_y + box2_h], fill=EMERALD)
    draw.text((info_x + 14, cur_y + 6), "VISUAL ACTING & DIRECTION:", font=font_mono_xs, fill=EMERALD)
    for i, line in enumerate(wrap_text(pick_lang(scene.get("visualActing"), lang, ""), font_ui_xs, info_w - 28, draw)[:5]):
        draw.text((info_x + 14, cur_y + 26 + i * 16), line, font=font_ui_xs, fill=TEXT_SLATE)
    cur_y += box2_h + 10

    # Box 3: Motion Specs
    box3_h = 84
    draw.rectangle([info_x, cur_y, info_x + info_w, cur_y + box3_h], fill=SURFACE_DARK, outline=BORDER_DARK, width=1)
    draw.rectangle([info_x, cur_y, info_x + 4, cur_y + box3_h], fill=AMBER)
    draw.text((info_x + 14, cur_y + 6), "MOTION SPECS & CAMERA PHYSICS:", font=font_mono_xs, fill=AMBER)
    for i, line in enumerate(wrap_text(pick_lang(scene.get("motionSpecs"), lang, ""), font_ui_xs, info_w - 28, draw)[:3]):
        draw.text((info_x + 14, cur_y + 26 + i * 16), line, font=font_ui_xs, fill=accent_rgb)
    cur_y += box3_h + 10

    # Box 4: Audio / SFX Cue
    box4_h = 54
    draw.rectangle([info_x, cur_y, info_x + info_w, cur_y + box4_h], fill=CONTAINER_DARK, outline=BORDER_DARK, width=1)
    draw.rectangle([info_x, cur_y, info_x + 4, cur_y + box4_h], fill=PURPLE)
    draw.text((info_x + 14, cur_y + 6), "AUDIO / SFX CUE:", font=font_mono_xs, fill=PURPLE)
    draw.text((info_x + 14, cur_y + 26), pick_lang(scene.get("audioSfxCue"), lang, "")[:115], font=font_ui_xs, fill=TEXT_MUTED)


def build_signoff_page(project: dict, total_pages: int, accent_rgb, accent_dim):
    img = Image.new("RGB", (PAGE_W, PAGE_H), BG_DARK)
    draw = ImageDraw.Draw(img)
    draw_grid_background(draw, accent_rgb)
    tel = project.get("telemetry", {})
    draw_page_header(draw, "AUDIT // GUARDRAILS & CLI", "SYSTEM VERIFICATION & REPRODUCTION", tel, total_pages, total_pages, accent_rgb)

    guardrails = project.get("architecture", {}).get("guardrails", [])
    draw.rectangle([40, 100, PAGE_W - 40, 620], fill=SURFACE_DARK, outline=BORDER_DARK, width=1)
    draw.rectangle([40, 100, PAGE_W - 40, 138], fill=accent_dim)
    draw.text((60, 110), "ACTIVE PIPELINE GUARDRAILS & QUALITY GATES", font=font_mono_md, fill=accent_rgb)

    for i, rule in enumerate(guardrails[:10]):
        ry = 160 + i * 44
        draw.rectangle([60, ry, PAGE_W - 60, ry + 34], fill=CONTAINER_DARK, outline=BORDER_DARK, width=1)
        draw.text((78, ry + 8), f"[PASS]  {rule}", font=font_ui_sm, fill=TEXT_WHITE)

    cli_cmd = project.get("cliCommand", "")
    draw.rectangle([40, 650, PAGE_W - 40, 790], fill=CONTAINER_DARK, outline=EMERALD, width=1)
    draw.text((60, 670), "DETERMINISTIC CLI REPRODUCTION COMMAND:", font=font_mono_sm, fill=EMERALD)
    draw.text((60, 710), cli_cmd[:130], font=font_mono_md, fill=TEXT_WHITE)

    draw.rectangle([40, 820, PAGE_W - 40, PAGE_H - 70], fill=SURFACE_DARK, outline=accent_rgb, width=1)
    draw.text((60, 845), f"VERIFIED BY AUTO-VIDEO-ENGINE // PROJECT: {project['id'].upper()}", font=font_ui_md, fill=accent_rgb)
    draw.text((60, 885), "Generated directly from src/data/projects/*.ts (Single Source of Truth)", font=font_ui_sm, fill=TEXT_SLATE)

    draw_page_footer(draw, project["id"], total_pages, total_pages, accent_rgb)
    return img


def main():
    parser = argparse.ArgumentParser(description="Universal Storyboard PDF Generator")
    parser.add_argument("project_id", help="Project ID matching src/data/projects/<project-id>.ts")
    parser.add_argument("--lang", default="vi", choices=["vi", "en", "kr"], help="Display language")
    parser.add_argument("--out", default="", help="Optional custom output PDF path")
    args = parser.parse_args()

    project = load_project_json(args.project_id)
    bp = project.get("productionBlueprint")
    if not bp or not bp.get("scenes"):
        raise ValueError(f"Dự án '{args.project_id}' chưa có dữ liệu productionBlueprint.scenes")

    scenes = bp["scenes"]
    accent_rgb = hex_to_rgb(project.get("themeColor", "#00E5FF"))
    accent_dim = dim_color(accent_rgb)
    tel = project.get("telemetry", {})

    scene_pages_count = math.ceil(len(scenes) / 2)
    total_pages = 1 + scene_pages_count + 1  # Cover + Scene pages + Sign-off

    pages = [build_cover_page(project, args.lang, total_pages, accent_rgb, accent_dim)]

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        for p_idx in range(scene_pages_count):
            page_num = 2 + p_idx
            img = Image.new("RGB", (PAGE_W, PAGE_H), BG_DARK)
            draw = ImageDraw.Draw(img)
            draw_grid_background(draw, accent_rgb)

            s_pair = scenes[p_idx * 2: p_idx * 2 + 2]
            labels = " & ".join(s.get("tabLabel", s.get("id", "")) for s in s_pair)
            draw_page_header(draw, f"SCENES // {labels}", pick_lang(bp.get("sectionTitle"), args.lang, "STORYBOARD"), tel, page_num, total_pages, accent_rgb)

            draw_scene_block(img, draw, 94, s_pair[0], args.lang, tmp_dir, accent_rgb, accent_dim)
            if len(s_pair) > 1:
                draw.line([(50, 542), (PAGE_W - 50, 542)], fill=BORDER_DARK, width=1)
                draw_scene_block(img, draw, 554, s_pair[1], args.lang, tmp_dir, accent_rgb, accent_dim)

            draw_page_footer(draw, project["id"], page_num, total_pages, accent_rgb)
            pages.append(img)

    pages.append(build_signoff_page(project, total_pages, accent_rgb, accent_dim))

    if args.out:
        out_pdf = Path(args.out)
    else:
        rel_pdf = project.get("downloads", {}).get("storyboardPdf", f"/downloads/{args.project_id}/{args.project_id}_Storyboard_Master.pdf")
        out_pdf = PUBLIC_DIR / rel_pdf.lstrip("/")

    out_pdf.parent.mkdir(parents=True, exist_ok=True)
    pages[0].save(
        str(out_pdf),
        save_all=True,
        append_images=pages[1:],
        resolution=150.0,
        quality=95,
    )
    print(f"✅ Đã xuất {len(pages)} trang PDF ({out_pdf.stat().st_size:,} bytes) -> {out_pdf}")


if __name__ == "__main__":
    main()
