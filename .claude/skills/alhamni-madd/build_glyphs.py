"""يولّد src/components/site/glyphs.ts: رسم أنصاف الكلمات الممدودة من خط Alexandria وزن 700.
الرسم متجهي حتى يتطابق في كل متصفح ولا ينتظر تحميل الخط. شغّله من جذر المشروع بعد أي تعديل في verbs.ts."""
import io, json, re
import uharfbuzz as hb
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

JOIN = "‍"
src = io.open("src/components/site/verbs.ts", encoding="utf-8").read()
pairs = [(m[0], m[1] or "ني") for m in re.findall(r'\bv\("([^"]+)"(?:, "([^"]+)")?\)', src)]
pairs += re.findall(r'head: "([^"]+)", tail: "([^"]+)"', src)
# كلمات ثابتة في الصفحات، وتصنيفات المحتوى المعروفة. ما عداها يُعرض نصًا
pairs += [("رؤيت", "نا"), ("رسالت", "نا"), ("ت", "مّ"), ("مه", "لًا"), ("التوجي", "ه"), ("التعلي", "م"), ("الإله", "ام"), ("التمكي", "ن"),
          ("تدري", "ب"), ("اجتماع", "ي"), ("توثي", "ق"), ("بيئ", "ة"), ("برام", "ج"), ("شراك", "ات"), ("مباد", "رات"), ("مب", "ادرات"), ("أخب", "ار"),
          ("فعالي", "ات"), ("تعلي", "م"), ("قانون", "ي"), ("تصمي", "م"), ("تط", "وع")]

f = instantiateVariableFont(TTFont("public/fonts/alexandria-arabic.woff2"), {"wght": 700})
f.flavor = None
b = io.BytesIO(); f.save(b)
font = hb.Font(hb.Face(b.getvalue()))
glyphs, order = f.getGlyphSet(), f.getGlyphOrder()

# الحروف تُخزّن مرة واحدة بإحداثيات نسبية على شبكة 500، والكلمة قائمة مواضع: أخف بكثير من رسم كل كلمة كاملة
table, index = [], {}

def short(gid):
    """مسار SVG نسبي مختصر لحرف واحد."""
    dec = DecomposingRecordingPen(glyphs)
    glyphs[order[gid]].draw(dec)
    out, cur = [], (0, 0)
    q = lambda p: (round(p[0] / 2), round(-p[1] / 2))
    nums = lambda *v: " ".join(str(n) for n in v).replace(" -", "-")
    for op, args in dec.value:
        if op == "moveTo":
            c = q(args[0]); out.append("m" + nums(c[0] - cur[0], c[1] - cur[1])); cur = start = c
        elif op == "lineTo":
            c = q(args[0]); dx, dy = c[0] - cur[0], c[1] - cur[1]
            out.append("" if not (dx or dy) else "h" + str(dx) if not dy else "v" + str(dy) if not dx else "l" + nums(dx, dy)); cur = c
        elif op == "qCurveTo":
            pts = list(args)
            for i in range(len(pts) - 1):
                c1 = pts[i]
                on = pts[-1] if i == len(pts) - 2 else ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
                c, e = q(c1), q(on)
                out.append("q" + nums(c[0] - cur[0], c[1] - cur[1], e[0] - cur[0], e[1] - cur[1])); cur = e
        elif op in ("closePath", "endPath"):
            out.append("z"); cur = start
        else: raise SystemExit(op)
    s = "".join(out)
    return re.sub(r"([a-z])([^a-z]+)(?:\1([^a-z]+))+", lambda x: x[1] + re.sub(x[1], " ", x[0][1:]).replace(" -", "-"), s)

def draw(text):
    u = hb.Buffer(); u.add_str(text); u.direction = "rtl"; u.script = "Arab"; u.language = "ar"
    hb.shape(font, u)
    x, parts = 0, []
    for i, p in zip(u.glyph_infos, u.glyph_positions):
        if i.codepoint not in index:
            index[i.codepoint] = len(table); table.append(short(i.codepoint))
        if table[index[i.codepoint]]: parts += [index[i.codepoint], round((x + p.x_offset) / 2), round(-p.y_offset / 2)]
        x += p.x_advance
    return [x, *parts]

heads = {h: draw(h + JOIN) for h, _ in pairs}
tails = {t: draw(JOIN + t) for _, t in pairs}
dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":"))
out = "/** مولّد من .claude/skills/alhamni-madd/build_glyphs.py، لا يُحرَّر يدويًا. */\n"
out += "/** حروف Alexandria وزن 700 على شبكة 500 للـem. */\nexport const GLYPHS: readonly string[] = [\n" + "".join(f"  {dump(g)},\n" for g in table) + "];\n"
out += "/** لكل نصف كلمة: العرض بألف em، ثم ثلاثيات (حرف، س، ص). */\n"
for name, d in (("HEADS", heads), ("TAILS", tails)):
    rows = "".join(f"  {dump(k)}: {dump(v)},\n" for k, v in d.items())
    out += f"export const {name}: Record<string, readonly number[] | undefined> = {{\n{rows}}};\n"
io.open("src/components/site/glyphs.ts", "w", encoding="utf-8", newline="\n").write(out)
print(len(heads), len(tails), len(table), len(out) // 1024, "KB")
