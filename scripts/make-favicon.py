"""Yellow rounded-square favicon with the Risette >> chevron glyph."""
from PIL import Image, ImageDraw

YELLOW = (255, 217, 0, 255)   # brand #ffd900
BLACK = (24, 24, 27, 255)

def chevron_icon(size: int) -> Image.Image:
    s = size * 8  # supersample
    img = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    r = int(s * 0.22)
    d.rounded_rectangle([0, 0, s - 1, s - 1], radius=r, fill=YELLOW)
    # double chevron » — two strokes, angled bars
    w = int(s * 0.11)
    y0, y1 = int(s * 0.26), int(s * 0.74)
    ym = s // 2
    x0, x1 = int(s * 0.26), int(s * 0.74)
    mid = (x0 + x1) // 2
    for off in (0, mid - x0 + int(s * 0.06)):
        pts = [(x0 + off, y0), (mid + off, ym), (x0 + off, y1)]
        d.line(pts, fill=BLACK, width=w, joint='curve')
    return img.resize((size, size), Image.LANCZOS)

# multi-size favicon.ico
sizes = [16, 32, 48]
imgs = [chevron_icon(n) for n in sizes]
imgs[0].save('src/app/favicon.ico', format='ICO', sizes=[(n, n) for n in sizes], append_images=imgs[1:])
# big icons for Next metadata
chevron_icon(192).save('src/app/icon.png')
chevron_icon(180).save('src/app/apple-icon.png')
print('favicon.ico + icon.png + apple-icon.png written')
