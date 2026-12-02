"""Composite the photos into the HD TV stack's screens and cut the stack out of its black background."""
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

T = '/tmp/claude-0/tv/'
tv = Image.open('new.png').convert('RGB')
lab = np.load('lab.npy'); bg = np.load('bg2.npy')  # tight mask: only true black is background

# The rear cabinets of TVs 2 and 4 rendered as near-black plastic and vanish against the page.
# Re-tint them to their own front colour, keeping the render's shading and vent detail.
def tint_back(box, colour, strength=0.82):
    global tv, bg
    a = np.array(tv).astype(float); L = a.max(axis=2)
    x0, y0, x1, y1 = box
    m = np.zeros(L.shape, bool); m[y0:y1, x0:x1] = True
    m &= (~bg) & (L < 60)
    m = ndi.binary_opening(m, iterations=1)
    # close the deep-shadow gaps inside the cabinet so it reads as one solid box
    inside = np.zeros_like(m); inside[y0:y1, x0:x1] = True
    m = ndi.binary_fill_holes(ndi.binary_closing(m, structure=np.ones((5, 5)), iterations=8)) & inside
    bg[m] = False
    hi = np.percentile(L[m], 97)
    shade = np.clip((L - 1) / max(hi - 1, 1), 0, 1) ** 0.8
    new = np.array(colour, float)[None, None, :] * (0.22 + 0.78 * shade[..., None]) * strength
    soft = ndi.gaussian_filter(m.astype(float), 1.2)[..., None]
    a = a * (1 - soft) + new * soft
    tv = Image.fromarray(np.clip(a, 0, 255).astype('uint8'))

tint_back((1015, 440, 1200, 768), (128, 140, 62))   # TV 2: olive
tint_back((924, 1072, 1236, 1462), (200, 128, 64))  # TV 4: warm tan

def screen(photo, label, crop, gain=1.0, max_x=None, min_y=None):
    m = lab == label
    if max_x: m[:, max_x:] = False  # keep off the control panel beside the screen
    if min_y: m[:min_y] = False  # and off the bezel above it
    m = ndi.binary_opening(m, iterations=3)
    m = ndi.binary_dilation(m, iterations=2)
    ys, xs = np.nonzero(m); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max(), ys.max()
    W, H = x1 - x0 + 1, y1 - y0 + 1
    cx, cy, cw = crop
    ch = int(cw * H / W)
    img = Image.open(T + photo).convert('RGB').crop((cx - cw // 2, cy - ch // 2, cx + cw // 2, cy + ch // 2)).resize((W, H), Image.LANCZOS)
    c = np.array(img).astype(float) * gain
    c[::3] *= 0.9  # fine scanlines
    yy, xx = np.mgrid[0:H, 0:W]
    v = 1 - 0.45 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) ** 1.6
    c *= np.clip(v, 0.35, 1)[..., None]
    mask = Image.fromarray((m[y0:y1 + 1, x0:x1 + 1] * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.5))
    tv.paste(Image.fromarray(np.clip(c, 0, 255).astype('uint8')), (int(x0), int(y0)), mask)

screen('vr.png', 2, (470, 760, 940))          # 1: VR headset
screen('ship.png', 178, (700, 470, 1186))     # 2: graffiti shipyard
screen('cat.png', 392, (561, 640, 1122), max_x=1566, min_y=813)      # 3: kneeling with the cat
screen('build.png', 730, (1000, 470, 1186), gain=1.35)  # 4: wiring a breadboard

alpha = Image.fromarray(((~bg) * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.5))
rgba = tv.convert('RGBA'); rgba.putalpha(alpha)
rgba = rgba.crop(rgba.getchannel('A').getbbox())
print(rgba.size)
rgba.save('/home/claude/kshitij-portfolio/public/hero/tv-stack.webp', quality=90, method=6)
prev = Image.new('RGB', rgba.size, (10, 10, 10)); prev.paste(rgba, (0, 0), rgba); prev.save('preview.png')
