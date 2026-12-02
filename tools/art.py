"""Bejustt — engraved line art, in the manner of old celestial atlases.
Each drawing is an SVG of fine strokes that draw themselves in (pathLength=1 + CSS)."""
from math import cos, sin, radians, pi

C = 300


def _f(x):
    return f"{x:.1f}".rstrip("0").rstrip(".")


class Art:
    def __init__(self):
        self.el, self.t = [], 0.0

    def add(self, tag, step=0.06, cls="", **a):
        attrs = " ".join(f'{k.replace("_", "-")}="{_f(v) if isinstance(v, float) else v}"' for k, v in a.items())
        c = f' class="{cls}"' if cls else ""
        self.el.append(f'<{tag}{c} {attrs} pathLength="1" style="--d:{self.t:.2f}s"/>')
        self.t += step

    def circle(self, r, cx=C, cy=C, step=0.08, cls=""):
        self.add("circle", step, cls, cx=float(cx), cy=float(cy), r=float(r))

    def line(self, x1, y1, x2, y2, step=0.015, cls=""):
        self.add("line", step, cls, x1=float(x1), y1=float(y1), x2=float(x2), y2=float(y2))

    def path(self, d, step=0.08, cls=""):
        self.add("path", step, cls, d=d)

    def dot(self, x, y, r=2.4):
        self.el.append(f'<circle class="st" cx="{_f(x)}" cy="{_f(y)}" r="{_f(r)}" style="--d:{self.t:.2f}s"/>')
        self.t += 0.02

    def ticks(self, r1, r2, n, every=0, r3=None, a0=0.0):
        for i in range(n):
            a = radians(a0 + i * 360 / n)
            rr = r3 if (every and i % every == 0 and r3) else r2
            self.line(C + r1 * cos(a), C + r1 * sin(a), C + rr * cos(a), C + rr * sin(a), 0.004)

    def ellipse(self, rx, ry, rot=0.0, cx=C, cy=C, step=0.08, cls=""):
        self.add("ellipse", step, cls, cx=float(cx), cy=float(cy), rx=float(rx), ry=float(ry), transform=f"rotate({_f(rot)} {_f(cx)} {_f(cy)})")

    def svg(self, extra=""):
        return f'<svg class="art" viewBox="0 0 600 600" aria-hidden="true">{"".join(self.el)}{extra}</svg>'


def astrolabe():
    a = Art()
    a.circle(262); a.circle(248); a.ticks(248, 238, 120, 10, 226); a.circle(214)
    for r in (176, 120, 60): a.circle(r)
    a.circle(150, C, C + 46, cls="soft"); a.circle(96, C, C - 70, cls="soft")
    for k in range(12):
        t = radians(k * 30); a.line(C + 60 * cos(t), C + 60 * sin(t), C + 214 * cos(t), C + 214 * sin(t), 0.02, "soft")
    t = radians(-28); a.line(C - 255 * cos(t), C - 255 * sin(t), C + 255 * cos(t), C + 255 * sin(t), 0.1)
    for (x, y) in [(232, 214), (390, 250), (352, 392), (214, 360), (300, 176), (420, 330)]: a.dot(x, y)
    a.circle(6)
    return a.svg()


def hemisphere():
    a = Art(); R = 232
    a.circle(R + 18); a.ticks(R + 18, R + 10, 72, 6, R + 2); a.circle(R)
    for k in (15, 30, 45, 60, 75):
        a.ellipse(R * cos(radians(k)), R, 0, step=0.05, cls="soft")
    a.line(C, C - R, C, C + R, 0.05)
    for lat in (-60, -40, -20, 0, 20, 40, 60):
        y = C - R * sin(radians(lat)); w = R * cos(radians(lat)); a.line(C - w, y, C + w, y, 0.04, "soft" if lat else "")
    for (x, y) in [(262, 214), (318, 196), (346, 240), (288, 262), (236, 276), (384, 286), (300, 232)]: a.dot(x, y, 3)
    return a.svg()


def codex():
    a = Art()
    a.path("M300 470 C 240 446 150 446 82 470 L 82 170 C 150 146 240 146 300 170 Z")
    a.path("M300 470 C 360 446 450 446 518 470 L 518 170 C 450 146 360 146 300 170 Z")
    a.line(300, 170, 300, 470, 0.08)
    for i in range(1, 4):
        y = 170 + i * 0.0
        a.path(f"M{82 - i * 6} {470 + i * 7} C {150 - i * 4} {446 + i * 7} {240} {446 + i * 7} 300 {470 + i * 7} C 360 {446 + i * 7} {450 + i * 4} {446 + i * 7} {518 + i * 6} {470 + i * 7}", 0.05, "soft")
    for side in (-1, 1):
        cx = 300 + side * 110
        for r in (40, 80, 118):
            a.path(f"M{cx - r} {320} A {r} {r} 0 0 1 {cx + r} {320}", 0.05, "soft")
        for k in range(-2, 3):
            t = radians(90 + k * 25); a.line(cx, 320, cx + 118 * cos(t), 320 - 118 * sin(t), 0.02, "soft")
    for (x, y) in [(160, 250), (214, 214), (236, 288), (150, 300), (380, 236), (430, 270), (410, 214), (468, 300), (356, 290)]: a.dot(x, y)
    return a.svg()


def compass():
    a = Art()
    a.circle(250); a.ticks(250, 242, 128, 8, 230); a.circle(222); a.circle(120, cls="soft")
    pts = []
    for i in range(16):
        ang = radians(-90 + i * 22.5); r = 210 if i % 4 == 0 else (150 if i % 2 == 0 else 96)
        pts.append((C + r * cos(ang), C + r * sin(ang)))
        ang2 = radians(-90 + i * 22.5 + 11.25); pts.append((C + 26 * cos(ang2), C + 26 * sin(ang2)))
    a.path("M" + " L".join(f"{_f(x)} {_f(y)}" for x, y in pts) + " Z", 0.3)
    for i in range(0, 16, 2):
        ang = radians(-90 + i * 22.5); r = 210 if i % 4 == 0 else 150
        a.line(C, C, C + r * cos(ang), C + r * sin(ang), 0.03, "soft")
    a.circle(10)
    return a.svg()


def orbits():
    a = Art()
    a.circle(14)
    for (rx, ry, rot) in [(250, 92, -18), (214, 150, 32), (168, 60, 70), (120, 104, -50), (264, 40, 8)]:
        a.ellipse(rx, ry, rot, step=0.12)
    for (rx, ry, rot, t) in [(250, 92, -18, 30), (214, 150, 32, 200), (168, 60, 70, 120), (120, 104, -50, 300), (264, 40, 8, 250)]:
        x0, y0 = rx * cos(radians(t)), ry * sin(radians(t)); r = radians(rot)
        a.dot(C + x0 * cos(r) - y0 * sin(r), C + x0 * sin(r) + y0 * cos(r), 5)
    a.ticks(282, 274, 96, 8, 266); a.circle(282, cls="soft")
    return a.svg()


def waves():
    a = Art()
    for i, r in enumerate(range(56, 300, 34)):
        a.path(f"M{_f(150 + r * cos(radians(-52)))} {_f(300 + r * sin(radians(-52)))} A {r} {r} 0 0 1 {_f(150 + r * cos(radians(52)))} {_f(300 + r * sin(radians(52)))}", 0.07, "soft" if i % 2 else "")
    a.circle(18, 150, 300); a.circle(4, 150, 300)
    a.line(90, 520, 510, 520, 0.05, "soft")
    for i in range(40):
        x = 100 + i * 10.3; h = 6 + 30 * abs(sin(i * 0.9) * cos(i * 0.31))
        a.line(x, 520 - h, x, 520 + h, 0.008)
    return a.svg()


def armillary():
    a = Art()
    a.circle(236); a.ticks(236, 228, 96, 8, 218)
    a.ellipse(236, 62, -23.4, step=0.12); a.ellipse(236, 62, 0, step=0.12, cls="soft"); a.ellipse(62, 236, 0, step=0.12, cls="soft")
    a.circle(36)
    for i in range(8):
        ang = radians(-90 + i * 45); x, y = C + 268 * cos(ang), C + 268 * sin(ang)
        a.circle(14, x, y, 0.04)
        k = cos(i * pi / 4)
        a.path(f"M{_f(x)} {_f(y - 14)} A {_f(abs(k) * 14 + 0.01)} 14 0 0 {1 if k > 0 else 0} {_f(x)} {_f(y + 14)}", 0.04, "soft")
    return a.svg()


def section_mark():
    a = Art()
    a.circle(250); a.ticks(250, 240, 60, 5, 228); a.circle(212, cls="soft"); a.circle(176, cls="soft")
    for k in range(6):
        t = radians(k * 60 + 30); a.line(C + 176 * cos(t), C + 176 * sin(t), C + 212 * cos(t), C + 212 * sin(t), 0.03)
    return a.svg('<text class="glyph" x="300" y="300" text-anchor="middle" dominant-baseline="central">§</text>')


ART = {"pb": codex, "ac": astrolabe, "at": hemisphere, "op": compass, "ev": armillary, "vo": waves, "cm": orbits, "pr": section_mark, "ps": orbits}
TAB = {"pb": ("I", "Publicationes"), "ac": ("II", "Academia"), "at": ("III", "Atlas"), "op": ("IV", "Occasiones"), "ev": ("V", "Conventus"),
       "vo": ("VI", "Voces"), "cm": ("VII", "Communitas"), "pr": ("VIII", "Principia"), "ps": ("IX", "Nuntii")}
