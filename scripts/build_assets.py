# -*- coding: utf-8 -*-
"""
剪纸艺坊 · 图片素材处理脚本
============================
把参考项目的原始素材裁切 / 压缩 / 合成，输出到 v3/images/ 下，
保证网页端体积可控（全站图片 < 5MB）。

运行： python scripts/build_assets.py
依赖： Pillow
"""
import os
from PIL import Image, ImageDraw, ImageFilter

SRC = r"D:\webhomework\web project\jianyun-papercutting"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "images")
OUT = os.path.abspath(OUT)

CREAM = (251, 244, 232)      # 宣纸底色
RED_DEEP = (110, 14, 18)     # 深红
RED = (142, 26, 31)


def ensure(*parts):
    p = os.path.join(OUT, *parts)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    return p


def load(rel):
    """打开素材；带 alpha 的统一转 RGBA。"""
    return Image.open(os.path.join(SRC, rel))


def flatten(im, bg=CREAM):
    """把透明图铺到底色上。"""
    im = im.convert("RGBA")
    canvas = Image.new("RGB", im.size, bg)
    canvas.paste(im, mask=im.split()[-1])
    return canvas


def trim_alpha(im, pad=8):
    """按 alpha 通道裁掉四周空白，留一点边距。"""
    im = im.convert("RGBA")
    box = im.split()[-1].getbbox()
    if not box:
        return im
    x0, y0, x1, y1 = box
    x0 = max(0, x0 - pad); y0 = max(0, y0 - pad)
    x1 = min(im.width, x1 + pad); y1 = min(im.height, y1 + pad)
    return im.crop((x0, y0, x1, y1))


def fit_inside(im, max_side):
    w, h = im.size
    k = min(1.0, max_side / max(w, h))
    if k < 1:
        im = im.resize((max(1, int(w * k)), max(1, int(h * k))), Image.LANCZOS)
    return im


# --------------------------------------------------------------------------
# 1. 首屏三张 banner（1600 x 560）
# --------------------------------------------------------------------------
def build_hero():
    W, H = 1600, 560

    # --- hero-01：实景照片，裁一条横向画面 ---
    photo = load("homepage/home.jpg").convert("RGB")
    pw, ph = photo.size                       # 3141 x 2086
    crop_h = int(pw / (W / H))                # 保持 1600:560 比例
    top = int(ph * 0.18)
    band = photo.crop((0, top, pw, min(ph, top + crop_h)))
    band = band.resize((W, H), Image.LANCZOS)
    band.save(ensure("hero", "hero-01.jpg"), quality=84, optimize=True, progressive=True)

    # --- hero-02 / hero-03：渐变底 + 剪纸实物，合成海报式画面 ---
    def poster(art_rel, art_h, x_right_pad, poster_name, top_color, bottom_color, max_art_w=None):
        bg = Image.new("RGB", (W, H))
        d = ImageDraw.Draw(bg)
        for y in range(H):                    # 纵向渐变
            k = y / (H - 1)
            c = tuple(int(top_color[i] + (bottom_color[i] - top_color[i]) * k) for i in range(3))
            d.line([(0, y), (W, y)], fill=c)

        # 作品右侧的柔和暖光，让剪纸从底色中"浮"起来
        glow = Image.new("L", (W, H), 0)
        gd = ImageDraw.Draw(glow)
        gd.ellipse([W * 0.52, -H * 0.5, W * 0.52 + H * 1.9, H * 1.5], fill=70)
        glow = glow.filter(ImageFilter.GaussianBlur(110))
        warm = Image.new("RGB", (W, H), (198, 82, 68))
        bg = Image.composite(warm, bg, glow)

        art = trim_alpha(load(art_rel))
        k = art_h / art.height
        art = art.resize((int(art.width * k), art_h), Image.LANCZOS)
        if max_art_w and art.width > max_art_w:
            k2 = max_art_w / art.width
            art = art.resize((max_art_w, int(art.height * k2)), Image.LANCZOS)
        x = W - art.width - x_right_pad
        y = (H - art.height) // 2
        bg.paste(art, (x, y), art)            # 以 alpha 合成
        bg.save(ensure("hero", poster_name), quality=86, optimize=True, progressive=True)

    # 福字剪纸（红色）——配近黑酒红底，红色才跳得出来
    poster("images/second.png", 520, 120, "hero-02.jpg",
           (30, 8, 10), (74, 16, 20), max_art_w=900)
    # 团花剪纸（墨色）——配标准酒红底，黑白对比明确
    poster("images/jianzhifenghua/yishutezheng/1.webp", 470, 150, "hero-03.jpg",
           (110, 14, 18), (150, 32, 36), max_art_w=860)


# --------------------------------------------------------------------------
# 2. 作品展示用剪纸（透明背景 webp，最长边 900）
# --------------------------------------------------------------------------
WORKS = [
    ("images/jianzhifenghua/ticaizuopin/chunjie.webp",   "w01"),  # 爆竹迎春
    ("images/jianzhifenghua/ticaizuopin/chunjie1.webp",  "w02"),  # 太平鼓
    ("images/jianzhifenghua/ticaizuopin/liyi.webp",      "w04"),  # 双喜临门
    ("images/jianzhifenghua/ticaizuopin/rensheng1.webp", "w06"),  # 花轿迎亲
    ("images/jianzhifenghua/ticaizuopin/xinyang.webp",   "w08"),  # 门神 · 执戟
    ("images/jianzhifenghua/ticaizuopin/xinyang2.webp",  "w09"),  # 关公
    ("images/jianzhifenghua/ticaizuopin/yu.webp",        "w11"),  # 连年有余
    ("images/jianzhifenghua/ticaizuopin/yuan.webp",      "w12"),  # 喜上眉梢
    ("images/jianzhifenghua/zhizuogongxu/tuzi.png",      "w15"),  # 玉兔呈祥
]


def build_works():
    for rel, name in WORKS:
        im = trim_alpha(load(rel), pad=4)
        im = fit_inside(im, 900)
        im.save(ensure("works", name + ".webp"), quality=90, method=6)


# --------------------------------------------------------------------------
# 3. 工艺流程四步图 / 文创 / 传承人 / 水印
# --------------------------------------------------------------------------
def build_culture():
    for i in range(1, 5):
        im = trim_alpha(load(f"images/jianzhifenghua/zhizuogongxu/step{i}.webp"), pad=2)
        im = fit_inside(im, 760)
        im.save(ensure("culture", f"step-{i}.webp"), quality=90, method=6)

    # 传承人：张永寿工作照 + 四位作者头像
    master = flatten(load("images/zuozhe/zhangyongshou/touxiang2.webp"), CREAM)
    fit_inside(master, 640).save(ensure("culture", "master-zhang.jpg"), quality=88, optimize=True)

    faces = {
        "zhangxiufang/image.webp": "artist-1.webp",   # 张秀芳
        "wangying.webp": "artist-2.webp",             # 汪颖
        "wangrui/touxiang.webp": "artist-3.webp",     # 王睿
        "wengwen/touxiang.webp": "artist-4.webp",     # 翁文
    }
    for src, dst in faces.items():
        im = load("images/zuozhe/" + src)
        im = flatten(im, (255, 255, 255))
        if src == "wangying.webp":
            # 原图是一张展板照片（带标题栏与红外框），这里裁出头肩区域做圆形头像
            im = im.crop((132, 150, 352, 370))
        im = fit_inside(im, 360)
        im.save(ensure("culture", dst), quality=88, method=6)

    # 艺术特征区：三张白线剪纸（深色底）
    for i, src in enumerate(["zuopin.png", "zuopin1.png", "zuopin2.png"], 1):
        im = load(f"images/zuozhe/zhangyongshou/{src}")
        im = flatten(im, CREAM)
        im = fit_inside(im, 560)
        im.save(ensure("culture", f"linecut-{i}.jpg"), quality=88, optimize=True)


def build_logo():
    """站点标识：朱红印章 + 白色六瓣团花（纯手写 SVG）。"""
    petals = []
    for i in range(6):
        petals.append(
            f'<ellipse cx="32" cy="19" rx="6.4" ry="11" transform="rotate({i*60} 32 32)"/>'
        )
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">'
        '<defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1">'
        '<stop offset="0" stop-color="#C1272D"/><stop offset="1" stop-color="#8E1A1F"/>'
        '</linearGradient></defs>'
        '<rect x="1.5" y="1.5" width="61" height="61" rx="12" fill="url(#s)"/>'
        '<rect x="5.5" y="5.5" width="53" height="53" rx="8" '
        'fill="none" stroke="#F5D98A" stroke-width="1.2" opacity=".75"/>'
        f'<g fill="none" stroke="#FBF4E8" stroke-width="2.1" opacity=".95">{"".join(petals)}</g>'
        '<circle cx="32" cy="32" r="6.2" fill="none" stroke="#F5D98A" stroke-width="2.1"/>'
        '<circle cx="32" cy="32" r="2" fill="#F5D98A"/>'
        '</svg>'
    )
    with open(ensure("logo.svg"), "w", encoding="utf-8") as f:
        f.write(svg)
    # favicon 复用同一份
    with open(ensure("favicon.svg"), "w", encoding="utf-8") as f:
        f.write(svg)


if __name__ == "__main__":
    build_hero()
    build_works()
    build_culture()
    build_logo()

    total = 0
    for root, _, files in os.walk(OUT):
        for f in files:
            p = os.path.join(root, f)
            total += os.path.getsize(p)
            print(f"{os.path.getsize(p)//1024:6d} KB  {os.path.relpath(p, OUT)}")
    print(f"\n合计 {total/1024/1024:.2f} MB")
