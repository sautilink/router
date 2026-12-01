from pathlib import Path
from urllib.request import Request, urlopen
from io import BytesIO
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps
import cairosvg
import json, hashlib
sources = {
    "airtel": ["https://upload.wikimedia.org/wikipedia/commons/d/da/Airtel_Africa_logo.svg","https://www.ipetano.co.tz/images/product/20250512091413.png"],
    "vodacom": ["https://cdn.bitrefill.com/content/cn/b_rgb%3AFFFFFF%2Cc_pad%2Ch_600%2Cw_800/v1647396526/vodacom-tanzania.webp","https://images.simplywall.st/asset/logos/vodacom.co.tz?size=200"],
    "yas": ["https://upload.wikimedia.org/wikipedia/commons/f/f2/Yas_Tanzania.svg","https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Yas_Tanzania.svg/3840px-Yas_Tanzania.svg.png"],
    "ttcl": ["https://mir-s3-cdn-cf.behance.net/project_modules/1400/302f9a96118011.5ea73c4c65ae6.png","https://fiber.ttcl.co.tz/application/ttcl_logo.png"],
    "halotel": ["https://upload.wikimedia.org/wikipedia/commons/d/d6/Logo_new_Halotel.png","https://newhope.co.tz/static/images/partners/halotel.png"],
    "mtn": ["https://upload.wikimedia.org/wikipedia/commons/2/2a/MTN_2022_logo.svg"],
    "safaricom": ["https://upload.wikimedia.org/wikipedia/commons/a/a7/Safaricom-logo-png_seeklogo-530479.svg"],
    "orange": ["https://upload.wikimedia.org/wikipedia/commons/c/c8/Orange_logo.svg"],
    "liquid": ["https://liquid.tech/wp-content/uploads/2022/12/logo_LIQUID-300x88.png"],
    "zuku": ["https://zuku.co.tz/logo.png"],
}
folder = Path("assets/providers")
folder.mkdir(parents=True, exist_ok=True)
def import_one(pair):
    brand, urls = pair
    path = folder / (brand+"-202612.png")
    existing = previous.get(brand)
    if path.is_file() and existing and hashlib.sha256(path.read_bytes()).hexdigest()==existing.get("sha256"):
        return brand, existing
    for url in urls:
        try:
            print("Downloading",brand,url,flush=True)
            req = Request(url, headers={"User-Agent": "SautiLinkRouter/1.0 (brand identification; https://router.sautilink.com)", "Accept": "image/*"})
            with urlopen(req, timeout=20) as r:
                raw = r.read(8*1024*1024+1)
            if len(raw)>8*1024*1024: raise ValueError("Image too large")
            if url.endswith(".svg"):
                raw = cairosvg.svg2png(bytestring=raw,output_width=512)
            with Image.open(BytesIO(raw)) as original:
                original.load()
                if min(original.size)<64: raise ValueError(f"Low resolution asset {brand}")
                rgba=original.convert("RGBA")
                if rgba.getbbox(): rgba=rgba.crop(rgba.getbbox())
                image = ImageOps.contain(rgba, (472,472), Image.Resampling.LANCZOS)
                canvas = Image.new("RGBA", (512,512), "white")
                canvas.alpha_composite(image, ((512-image.width)//2,(512-image.height)//2))
                path = folder / (brand+"-202612.png")
                canvas.convert("RGB").save(path, optimize=True)
                print("Imported",brand, original.size, path.stat().st_size,flush=True)
                return brand,{"source":url,"sha256":hashlib.sha256(path.read_bytes()).hexdigest(),"original_size":list(original.size)}
        except Exception as e:
            print("Source failed",brand,str(e),flush=True)
    raise RuntimeError("No reviewed source could be imported: "+brand)
previous=json.loads((folder/"sources.json").read_text()) if (folder/"sources.json").exists() else {}
output=dict(previous)
with ThreadPoolExecutor(max_workers=5) as pool:
    from concurrent.futures import as_completed
    for future in as_completed([pool.submit(import_one,pair) for pair in sources.items()]):
        try:
            brand,entry=future.result(); output[brand]=entry
        except RuntimeError as e:
            print("Skipping unavailable source:",e,flush=True)
(folder/"sources.json").write_text(json.dumps(output,indent=2)+"\n")

# Attach marks only to matching provider brands, and only after import succeeds.
# Preserve the catalog's existing names, aliases, country and route data.
import re
catalog_path=Path("assets/router-catalog.json")
catalog=catalog_path.read_text()
rules=[("airtel",r"^Airtel (?!Xstream)",None),("vodacom",r"^Vodacom ",None),("yas",r"^Yas ",None),("ttcl",r"^TTCL$","TZ"),("halotel",r"^Halotel$","TZ"),("mtn",r"^MTN ",None),("safaricom",r"^Safaricom(?: |$)",None),("orange",r"^Orange ",None),("liquid",r"^(Liquid Intelligent Technologies|Raha Liquid Telecom)",None),("zuku",r"^Zuku ",None)]
def patch_provider(match):
    raw=match.group(0)
    p=json.loads(raw)
    for logo,pattern,country in rules:
        if logo in output and (folder/(logo+"-202612.png")).is_file() and re.search(pattern,p["name"],re.I) and (country is None or country==p["country"]):
            p["logo"]=logo
            break
    return json.dumps(p,ensure_ascii=False,separators=(",",":"))
catalog=re.sub(r'\{"name":"[^"\n]+","country":"[A-Z]{2}"[^\n]*?\}(?=,?$)',patch_provider,catalog,flags=re.M)
catalog_path.write_text(catalog)
sw_path=Path("sw.js")
sw=sw_path.read_text()
for logo in output:
    asset="/assets/providers/"+logo+"-202612.png"
    if (folder/(logo+"-202612.png")).is_file() and asset not in sw:
        sw=sw.replace('  "/assets/router-catalog.json",','  "/assets/router-catalog.json",\n  "'+asset+'",')
sw_path.write_text(sw)
