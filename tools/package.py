"""Verify this edition, optionally export its prompt texts or make offline ZIPs."""

from argparse import ArgumentParser
from collections import Counter
from html import unescape
from pathlib import Path
import json
import re
import struct
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
SKILL = ROOT / "skills" / "halftone-collage"


def require(ok, why):
    if not ok:
        raise ValueError(why)


def verify(export):
    page = (DOCS / "index.html").read_text(encoding="utf-8")
    brief = unescape(re.search(r'<template id="brief">(.*?)</template>', page, re.S)[1])
    skill = (SKILL / "SKILL.md").read_text(encoding="utf-8")
    require(brief in skill, "Print brief differs from the skill")
    articles = re.findall(r'<article data-id="([a-z-]+)" data-theme="(\w+)">(.*?)</article>', page, re.S)
    ids = {key for key, _, _ in articles}
    counts = Counter(theme for _, theme, _ in articles)
    require(len(ids) == len(articles) == 25, "Expected 25 distinct prints")
    require(len(counts) == 5 and set(counts.values()) == {5}, "Expected five prints per theme")

    files = [DOCS / x for x in ("index.html", "gallery.css", "gallery.js", "mark.svg")]
    script = (DOCS / "gallery.js").read_text(encoding="utf-8")
    motion = json.loads(re.search(r"const motion = (\{.+?\n\});", script, re.S)[1])
    require(set(motion) == ids and len(set(motion.values())) == len(ids), "Each print needs a distinct motion prompt")
    for film in ("morning", "original"):
        movie, poster, captions = [DOCS / "film" / f"{film}.{ext}" for ext in ("mp4", "jpg", "vtt")]
        require(movie.is_file() and movie.stat().st_size > 1_000_000, movie)
        with movie.open("rb") as src:
            require(src.read(12)[4:8] == b"ftyp", movie)
            offset = 0
            while True:
                src.seek(offset)
                header = src.read(8)
                require(len(header) == 8, f"No MP4 index in {film}")
                length, atom = struct.unpack(">I4s", header)
                if atom == b"moov":
                    break
                require(atom != b"mdat" and length >= 8, f"Move the MP4 index before media data in {film}")
                offset += length
        require(poster.read_bytes().startswith(b"\xff\xd8"), poster)
        require(captions.read_text(encoding="utf-8").startswith("WEBVTT"), captions)
        files.extend([movie, poster, captions])
    for i, (key, theme, body) in enumerate(articles, 1):
        require(f'<span class="number">{i:02d}</span>' in body, f"Print number for {key}")
        require(re.search(r'<img alt="[^"]+"', body), f"Missing image description for {key}")
        scene = unescape(re.search(r'<template class="scene">(.*?)</template>', body, re.S)[1])
        png = DOCS / "prints" / f"{key}.png"
        thumb = DOCS / "thumbs" / f"{key}.webp"
        preview = DOCS / "preview" / f"{key}.jpg"
        require(preview.read_bytes().startswith(b"\xff\xd8"), preview)
        prompt = DOCS / "prompts" / f"{key}.txt"
        with png.open("rb") as source:
            head = source.read(24)
        require(head.startswith(b"\x89PNG\r\n\x1a\n") and struct.unpack(">II", head[16:24]) == (1536, 1024), png)
        with thumb.open("rb") as source:
            require(source.read(12)[8:] == b"WEBP", thumb)
        text = (brief + " " + scene).encode("utf-8")
        if export:
            prompt.parent.mkdir(exist_ok=True)
            prompt.write_bytes(text)
        require(prompt.read_bytes() == text, f"Prompt differs for {key}")
        for path in (png, thumb, preview, prompt):
            require('"' + path.relative_to(DOCS).as_posix() + '"' in body, f"Missing link for {path.name}")
            files.append(path)
    for folder in ("prints", "thumbs", "preview", "prompts"):
        require({p.stem for p in (DOCS / folder).iterdir()} == ids, f"Check contents of {folder}")
    references = SKILL / "references"
    skill_files = [SKILL / "SKILL.md", SKILL / "agents/openai.yaml", references / "prompt-book.html",
                   references / "film.md", references / "frontier-prompts.txt", references / "needle-drop.txt"]
    skill_files += sorted((references / "plates").glob("*.png"))
    require(len(skill_files) == 15 and all(p.is_file() for p in skill_files), "Incomplete skill")
    print(f"Verified {len(ids)} prints, previews and prompts in {len(counts)} themes, two films and {len(skill_files)} skill files.")
    return skill_files, files


def archive(destination, name, root, files):
    destination.mkdir(parents=True, exist_ok=True)
    path = destination / (name + ".zip")
    with ZipFile(path, "w") as output:
        for f in sorted(files):
            entry = ZipInfo(name + "/" + f.relative_to(root).as_posix())
            entry.external_attr = 0o100644 << 16
            method = ZIP_STORED if f.suffix in (".png", ".webp", ".mp4", ".jpg") else ZIP_DEFLATED
            output.writestr(entry, f.read_bytes(), compress_type=method)
    with ZipFile(path) as check:
        require(check.testzip() is None, path)
    print(f"{path.name}  {len(files)} files  {path.stat().st_size:,} bytes")


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--export-prompts", action="store_true", help="Write exact .txt prompts from the gallery")
    parser.add_argument("--output", type=Path, help="Make the two ZIP files in this directory")
    args = parser.parse_args()
    skill, gallery = verify(args.export_prompts)
    if args.output:
        archive(args.output, "halftone-collage", SKILL, skill)
        archive(args.output, "halftone-gallery", DOCS, gallery)
