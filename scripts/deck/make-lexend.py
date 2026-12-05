# Makes static "Lexend Light" (300), "Lexend" (400) and "Lexend" Bold (600) TTFs from the site's variable woff2, for LibreOffice.
# uvx --from "fonttools[woff]" python scripts/deck/make-lexend.py src/app/fonts/lexend-latin.woff2 ~/.local/share/fonts/lexend && fc-cache -f
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
src, out = sys.argv[1], sys.argv[2]
for fam, sub, w, bold in [("Lexend Light","Regular",300,False),("Lexend","Regular",400,False),("Lexend","Bold",600,True)]:
    f = TTFont(src); f.flavor=None
    f = instantiateVariableFont(f, {"wght": w})
    n = f["name"]
    for rec in list(n.names):
        if rec.nameID in (1,2,4,6,16,17,25): n.removeNames(nameID=rec.nameID)
    full=f"{fam} {sub}".replace(" Regular","") if sub=="Regular" else f"{fam} {sub}"
    for i,v in [(1,fam),(2,sub),(4,full),(6,full.replace(" ","-"))]: n.setName(v,i,3,1,0x409); n.setName(v,i,1,0,0)
    f["OS/2"].usWeightClass=w; f["OS/2"].fsSelection = (0x20 if bold else 0x40); f["head"].macStyle = 1 if bold else 0
    f.save(f"{out}/{full.replace(' ','')}.ttf"); print("wrote", full)
