from pathlib import Path
from urllib.request import Request, urlopen
from io import BytesIO
from PIL import Image, ImageOps
import json, hashlib
sources = {
    "airtel": "https://www.ipetano.co.tz/images/product/20250512091413.png",
    "vodacom": "https://cdn.bitrefill.com/content/cn/b_rgb%3AFFFFFF%2Cc_pad%2Ch_600%2Cw_800/v1647396526/vodacom-tanzania.webp",
    "yas": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Yas_Tanzania.svg/3840px-Yas_Tanzania.svg.png",
    "ttcl": "https://fiber.ttcl.co.tz/application/ttcl_logo.png",
    "halotel": "https://newhope.co.tz/static/images/partners/halotel.png",
}
folder = Path("assets/providers")
folder.mkdir(parents=True, exist_ok=True)
output = {}
for brand, url in sources.items():
    req = Request(url, headers={"User-Agent": "SautiLinkRouter/1.0 (brand identification; https://router.sautilink.com)", "Accept": "image/*"})
    with urlopen(req, timeout=25) as r:
        raw = r.read(8*1024*1024+1)
    if len(raw)>8*1024*1024: raise ValueError("Image too large")
    with Image.open(BytesIO(raw)) as original:
        original.load()
        if min(original.size)<64: raise ValueError(f"Low resolution asset {brand}")
        image = ImageOps.contain(original.convert("RGBA"), (512,512), Image.Resampling.LANCZOS)
        canvas = Image.new("RGBA", (512,512), "white")
        canvas.alpha_composite(image, ((512-image.width)//2,(512-image.height)//2))
        path = folder / (brand+"-202612.png")
        canvas.convert("RGB").save(path, optimize=True)
        output[brand]={"source":url,"sha256":hashlib.sha256(path.read_bytes()).hexdigest(),"original_size":list(original.size)}
        print(brand, original.size, path.stat().st_size)
(folder/"sources.json").write_text(json.dumps(output,indent=2)+"\n")
