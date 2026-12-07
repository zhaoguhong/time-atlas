"""Render the two photographic topic films from the sources listed in docs/topic-film-flagship-sources.md."""

import argparse
import math
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image

SIZE = (1440, 810)
FPS = 24


def photograph(path, first, last, count, studio=False):
    """Move an optical window over the photograph. Positions are normalized to the original."""
    with Image.open(path) as original:
        image = original.convert("RGB")
    width, height = image.size
    margin = 0
    if studio:
        # Only extend empty studio background at the left and right of the photograph.
        margin = width // 2
        canvas = Image.new("RGB", (2 * margin + width, height))
        left_edge = image.crop((4, 0, 36, height)).resize((1, height), Image.Resampling.BOX)
        canvas.paste(left_edge.resize((margin, height)), (0, 0))
        canvas.paste(image, (margin, 0))
        right_edge = image.crop((width - 36, 0, width - 4, height)).resize((1, height), Image.Resampling.BOX)
        canvas.paste(right_edge.resize((margin, height)), (margin + width, 0))
        image = canvas
    for i in range(count):
        u = (1 - math.cos(math.pi * i / (count - 1))) / 2
        x, y, span = [a + (b - a) * u for a, b in zip(first, last)]
        w = width * span
        h = w * SIZE[1] / SIZE[0]
        left = x * width + margin - w / 2
        top = y * height - h / 2
        box = (left, top, left + w, top + h)
        if not (0 <= left and 0 <= top and box[2] <= image.width and box[3] <= image.height):
            raise ValueError(f"Camera outside source photograph: {path.name} {box}")
        yield image.resize(SIZE, Image.Resampling.LANCZOS, box=box)


def landscape(ffmpeg, path, start, count, crop):
    filters = f"fps={FPS},crop={crop},scale={SIZE[0]}:{SIZE[1]}:flags=lanczos"
    command = [
        ffmpeg, "-loglevel", "error", "-ss", str(start), "-i", str(path),
        "-an", "-vf", filters, "-frames:v", str(count),
        "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1",
    ]
    with subprocess.Popen(command, stdout=subprocess.PIPE) as decoder:
        for _ in range(count):
            yield Image.frombytes("RGB", SIZE, decoder.stdout.read(SIZE[0] * SIZE[1] * 3))
        if decoder.wait():
            raise RuntimeError("Could not decode mountain footage")


def porcelain(sources):
    ewer, company, arms = [sources / f"{name}.jpg" for name in ("202581", "49294", "206723")]
    # The opening and closing details align the armorial shield with the center of the lens.
    yield 0, photograph(ewer, (.48, .61, 1.03), (.52, .66, .79), 76, studio=True)
    yield 0, photograph(ewer, (.53, .54, 1.67), (.50, .52, 1.90), 68, studio=True)
    yield 7, photograph(ewer, (.535, .69, .64), (.52, .71, .55), 72)
    yield 6, photograph(company, (.35, .33, .51), (.47, .46, .63), 108)
    yield 0, photograph(company, (.53, .56, .77), (.50, .515, 1.15), 108, studio=True)
    yield 7, photograph(arms, (.50, .53, 1.13), (.51, .505, .81), 116, studio=True)
    yield 0, photograph(arms, (.54, .42, .47), (.50, .54, .41), 100)


def silk(sources, ffmpeg, plate, letter):
    mountain = sources / "glacier.webm"
    silk_fragment = sources / "silk_dura.jpg"
    # The valley and the ridge are two views from the same modern location.
    yield 0, landscape(ffmpeg, mountain, 4.5, 120, "3840:2160:0:0")
    yield 0, landscape(ffmpeg, mountain, 140, 96, "2016:1134:680:660")
    yield 6, photograph(plate, (.492, .314, .76), (.470, .295, .715), 94)
    yield 0, photograph(letter, (.41, .20, .55), (.61, .24, .60), 122)
    yield 5, photograph(silk_fragment, (.50, .45, .673), (.52, .425, .62), 114)
    yield 0, photograph(silk_fragment, (.40, .405, .34), (.61, .435, .316), 102)


def render(name, shots, stills, output, work, ffmpeg):
    movie = work / f"{name}.mp4"
    command = [
        ffmpeg, "-hide_banner", "-loglevel", "error", "-y",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{SIZE[0]}x{SIZE[1]}",
        "-r", str(FPS), "-i", "pipe:0", "-an",
        "-vf", "scale=out_color_matrix=bt709,format=yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:v", "libx264", "-threads", "4", "-preset", "slow", "-crf", "25",
        "-maxrate", "880k", "-bufsize", "720k",
        "-x264-params", "vbv-init=0.35:zones=0,47,b=0.80",
        "-g", "48", "-movflags", "+faststart", str(movie),
    ]
    previous = None
    frame = 0
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        for dissolve, shot in shots:
            outgoing = previous
            for i, incoming in enumerate(shot):
                previous = incoming
                if i < dissolve:
                    incoming = Image.blend(outgoing, incoming, (i + 1) / (dissolve + 1))
                if frame in stills:
                    incoming.save(work / f"{name}-{stills[frame]}.webp", quality=85, method=6)
                encoder.stdin.write(incoming.tobytes())
                frame += 1
        encoder.stdin.close()
        if encoder.wait() or frame != 27 * FPS:
            raise RuntimeError(f"Encoding failed for {name} ({frame} frames)")
    shutil.move(movie, output / movie.name)
    for result in work.glob(f"{name}-*.webp"):
        shutil.move(result, output / result.name)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sources", required=True, type=Path)
    parser.add_argument("--output", type=Path, default=Path("public/images/topic-films/flagship"))
    parser.add_argument("--ffmpeg", default="ffmpeg")
    parser.add_argument("--film", choices=["both", "porcelain", "silk-road"], default="both")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as directory:
        work = Path(directory)
        if args.film in ("both", "porcelain"):
            stills = {16: "ewer", 397: "company", 584: "arms"}
            render("porcelain", porcelain(args.sources), stills, args.output, work, args.ffmpeg)
        if args.film in ("both", "silk-road"):
            with Image.open(args.sources / "serindia-cliv.jp2") as plate:
                scale = plate.width / 1100
                corrected = plate.rotate(1.62, resample=Image.Resampling.BICUBIC, fillcolor=255)
                source_plate = work / "plate.png"
                corrected.save(source_plate)
                box = tuple(round(value * scale) for value in (182, 50, 607, 780))
                letter = work / "letter.png"
                corrected.crop(box).save(letter)
            shots = silk(args.sources, args.ffmpeg, source_plate, letter)
            stills = {54: "qilian", 266: "letter", 465: "textile"}
            render("silk-road", shots, stills, args.output, work, args.ffmpeg)


if __name__ == "__main__":
    main()
