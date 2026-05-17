"""Regenerate public/images/{1..5}.webp for the letter polaroid layout."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
IMG = ROOT / "public" / "images"

LETTER_SOURCES: dict[int, list[Path]] = {
    1: [IMG / "1.jpg", IMG / "1.webp"],
    2: [IMG / "2.JPG", IMG / "2.jpg", IMG / "2.webp"],
    3: [IMG / "3.png", IMG / "3.webp"],
    4: [
        IMG / "bb3572f3-fd2c-4040-bd8b-0600238bb593.jpg",
        IMG / "4.png",
        IMG / "4.jpg",
        IMG / "4.jpeg",
        IMG / "4.webp",
    ],
    5: [IMG / "5.jpeg", IMG / "5.jpg", IMG / "5.webp"],
}


def center_crop(im: Image.Image, tw: int, th: int) -> Image.Image:
    scale = max(tw / im.width, th / im.height)
    nw, nh = round(im.width * scale), round(im.height * scale)
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    left = (nw - tw) // 2
    top = (nh - th) // 2
    return im.crop((left, top, left + tw, top + th))


def save_webp(im: Image.Image, path: Path, quality: int) -> None:
    im.convert("RGB").save(path, "WEBP", quality=quality, method=6)


def resolve_source(n: int) -> Path:
    for path in LETTER_SOURCES[n]:
        if path.is_file():
            return path
    raise FileNotFoundError(f"No source for letter image {n} in {IMG}")


def main() -> None:
    # Center portrait
    im1 = ImageOps.exif_transpose(Image.open(resolve_source(1)))
    im1.thumbnail((900, 1200), Image.Resampling.LANCZOS)
    out1 = IMG / "1.webp"
    save_webp(im1, out1, 84)
    print(out1.name, im1.size, f"{out1.stat().st_size // 1024} KB")

    for n in (2, 3, 4, 5):
        im = ImageOps.exif_transpose(Image.open(resolve_source(n)))
        im = center_crop(im, 384, 480)
        out = IMG / f"{n}.webp"
        save_webp(im, out, 80)
        print(out.name, im.size, f"{out.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
