"""Encode enlarged versions of the article photographs from The Met's original JPEGs."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory

from PIL import Image, ImageChops, ImageOps, ImageStat

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = Path("images/topic-films/details")
LONG_EDGE = 1920


def verify_view(original, thumbnail):
    """Check scale-independent layout, orientation and colour against the published article figure."""
    ar_original = original.width / original.height
    ar_thumb = thumbnail.width / thumbnail.height
    if abs(ar_original / ar_thumb - 1) > 0.006:
        raise ValueError("Aspect ratios differ")
    a, b = [im.convert("RGB").resize((96, 96), Image.Resampling.LANCZOS) for im in [original, thumbnail]]
    if max(ImageStat.Stat(ImageChops.difference(a, b)).mean) > 5:
        raise ValueError("The full-size photograph differs from the published figure")


def encode(record, source, output):
    with Image.open(source) as original, Image.open(ROOT / record["file"]) as thumbnail:
        if not record["isPublicDomain"] or record["license"] != "CC0 1.0":
            raise ValueError(f"No CC0 image recorded for {record['objectId']}")
        image = ImageOps.exif_transpose(original)
        verify_view(image, thumbnail)
        original_size = image.size
        image.thumbnail((LONG_EDGE, LONG_EDGE), Image.Resampling.LANCZOS)
        options = {"icc_profile": original.info["icc_profile"]} if original.info.get("icc_profile") else {}
        image.save(output, "WEBP", quality=90, method=6, **options)
        return original_size, image.size


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sources", type=Path, required=True, help="Directory of museum originals named OBJECTID.jpg")
    args = parser.parse_args()
    records = json.loads((ROOT / "data/article-images.json").read_text())["images"]
    entries = []
    source_rows = []
    with TemporaryDirectory() as tmp:
        stage = Path(tmp)
        for record in records:
            object_id = record['objectId']
            key = f"met-{object_id}"
            filename = key + ".webp"
            source = args.sources / f"{object_id}.jpg"
            original, size = encode(record, source, stage / filename)
            url = record['imageUrl'].replace('/web-large/', '/original/')
            entries.append(
                f"  '{key}': {{ src: 'images/topic-films/details/{filename}', width: {size[0]}, height: {size[1]} }},"
            )
            source_rows.append(
                f"| [{object_id}]({record['sourceUrl']}) | [馆方原图]({url}) | {original[0]} × {original[1]} | "
                f"{size[0]} × {size[1]} | `{sha256(source.read_bytes()).hexdigest()}` |"
            )
        directory = ROOT / "public" / PUBLIC
        directory.mkdir(parents=True, exist_ok=True)
        for asset in stage.iterdir():
            shutil.copyfile(asset, directory / asset.name)
    registry = "export const articleImageDetails: Record<string, { src: string; width: number; height: number }> = {\n"
    (ROOT / "src/data/article-image-details.ts").write_text(registry + "\n".join(entries) + "\n}\n")
    docs = """# 正文馆藏图片的高清版本

正文先显示大都会艺术博物馆的小图。点开细看时，读取同一张照片的本地 WebP。所有图像来自馆方开放馆藏，采用 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。馆藏号、题名、捐赠信息和小图记录见[正文图像清单](../data/article-images.json)。[馆方开放获取说明](https://www.metmuseum.org/hubs/open-access)

原件保留拍摄方向、完整画面和已有色彩描述文件。长边最多 1920 像素。骆驼俑与印花棉布的馆方原图较小，分别保留 925 和 704 像素的原始长边。

<!-- prettier-ignore -->
| 藏品 | 照片 | 原件像素 | 本地 WebP 像素 | 原件 SHA-256 |
| --- | --- | --- | --- | --- |
"""
    docs += "\n".join(source_rows)
    docs += """

将表中原图按藏品 ID 命名为 `<ID>.jpg`，存入同一目录。在安装 Pillow（含 WebP 支持）的 Python 3 环境中运行下列命令。脚本缩小原图，与正文小图比对长宽比和色差，再编码细看图并更新索引。

```sh
python3 scripts/build-article-image-details.py --sources /path/to/originals
```
"""
    (ROOT / "docs/article-image-details.md").write_text(docs)


if __name__ == "__main__":
    main()
