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
}
folder = Path("assets/providers")
folder.mkdir(parents=True, exist_ok=True)
def import_one(pair):
    brand, urls = pair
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
with ThreadPoolExecutor(max_workers=5) as pool:
    output=dict(pool.map(import_one,sources.items()))
(folder/"sources.json").write_text(json.dumps(output,indent=2)+"\n")
