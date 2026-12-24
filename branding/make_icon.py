# Lost Property's icon: a navy umbrella with a brass luggage tag, on the desk's deep green.
import cairosvg

BG = "#24493D"

def art(scale=1.0, mono=False):
    s = scale
    X = lambda v: 512 + (v - 512) * s
    W = lambda v: v * s
    ink = "#ffffff" if mono else "#1F2421"
    canopy = "#ffffff" if mono else "#3B6FB6"
    fold = "#ffffff" if mono else "#2A4F86"
    tag = "#ffffff" if mono else "#F4F0E6"
    p = []
    p.append(f'<path d="M{X(380)} {X(250)} L{X(512)} {X(160)} L{X(644)} {X(250)} L{X(590)} {X(640)} H{X(434)} Z" fill="{canopy}" stroke="{ink}" stroke-width="{W(18)}" stroke-linejoin="round"/>')
    if not mono:
        p.append(f'<path d="M{X(512)} {X(160)} L{X(512)} {X(640)} M{X(450)} {X(220)} L{X(470)} {X(640)} M{X(574)} {X(220)} L{X(554)} {X(640)}" stroke="{fold}" stroke-width="{W(10)}"/>')
    p.append(f'<path d="M{X(512)} {X(640)} V{X(790)} Q{X(512)} {X(870)} {X(440)} {X(860)} Q{X(390)} {X(850)} {X(396)} {X(800)}" fill="none" stroke="{ink if mono else "#C99A3B"}" stroke-width="{W(36)}" stroke-linecap="round"/>')
    # luggage tag on a string
    p.append(f'<path d="M{X(580)} {X(560)} Q{X(640)} {X(600)} {X(660)} {X(620)}" fill="none" stroke="{ink}" stroke-width="{W(8)}"/>')
    p.append(f'<g transform="rotate(18 {X(720)} {X(680)})"><rect x="{X(640)}" y="{X(610)}" width="{W(170)}" height="{W(110)}" rx="{W(16)}" fill="{tag}" stroke="{ink}" stroke-width="{W(12)}"/>'
             + ("" if mono else f'<circle cx="{X(668)}" cy="{X(665)}" r="{W(12)}" fill="#C99A3B"/><text x="{X(742)}" y="{X(690)}" text-anchor="middle" font-family="Nunito, Arial Black, sans-serif" font-weight="900" font-size="{W(62)}" fill="#1F2421">214</text>') + '</g>')
    return f'<g transform="translate({W(-30)} {W(-10)})">' + "".join(p) + "</g>"

def svg(body, bg=None):
    b = f'<rect width="1024" height="1024" fill="{bg}"/>' if bg else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">{b}{body}</svg>'

files = {"icon.svg": svg(art(1.0), BG), "icon-fg.svg": svg(art(0.7)), "icon-bg.svg": svg("", BG), "icon-mono.svg": svg(art(0.7, mono=True))}
for name, content in files.items():
    open(name, "w").write(content)
    cairosvg.svg2png(bytestring=content.encode(), write_to=name.replace(".svg", ".png"), output_width=1024, output_height=1024)
cairosvg.svg2png(bytestring=files["icon.svg"].encode(), write_to="play-icon-512.png", output_width=512, output_height=512)
print("ok")
