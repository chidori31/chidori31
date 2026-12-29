"""Bundle the two built pages with their local assets. Run manually after src/build.mjs."""

import argparse
import re
from io import BytesIO
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

DOCS = Path(__file__).resolve().parents[1] / "docs"
ZIP = DOCS / "assets/syncguard.zip"
SITE = "https://chidori31.github.io/chidori31/"


def offline_page(lang: str) -> bytes:
    russian = lang == "ru"
    prefix, other = ("ru/", "en") if russian else ("", "ru")
    site = SITE + prefix
    parent = "../../../" if russian else "../../"
    page = (DOCS / prefix / "syncguard/deadlines/index.html").read_text(encoding="utf-8")
    page = re.sub(r' +<a download href="[^"]+/syncguard\.zip">[^<]+</a>\n', "", page)
    page = page.replace(parent + "assets/", "assets/")
    page = page.replace(
        parent + ("" if russian else "ru/") + "syncguard/deadlines/", other + ".html"
    )
    page = page.replace('href="../../"', f'href="{site}"')
    page = page.replace('href="../', f'href="{site}syncguard/')
    if 'href="../' in page or "syncguard.zip" in page or f'href="{other}.html"' not in page:
        raise ValueError(f"Check offline links in {lang}")
    return page.encode("utf-8")


def files() -> dict[str, bytes]:
    result = {lang + ".html": offline_page(lang) for lang in ("en", "ru")}
    for name in (
        "deadlines.css",
        "deadlines.js",
        "icon.svg",
        "FONT-LICENSE.txt",
        "latin.woff2",
        "cyrillic.woff2",
    ):
        result["assets/" + name] = (DOCS / "assets" / name).read_bytes()
    result["README.txt"] = (
        "SyncGuard | Bitrix24 + 1C\n\n"
        "Extract the whole archive and open en.html. The seven examples use synthetic data.\n"
        "Keep assets/ beside the HTML files. No server, Python installation or internet required.\n"
        "Copy example link points to the public site. External links need a connection.\n\n"
        "Распакуйте архив целиком и откройте ru.html. Все семь примеров учебные.\n"
        "Оставьте папку assets рядом с HTML. Сервер, установка Python и интернет не нужны.\n"
        "Кнопка копирует ссылку на публичный пример. Для перехода по внешним ссылкам нужна сеть.\n\n"
        "https://github.com/chidori31/SyncGuard\n"
        "https://github.com/chidori31/chidori31/blob/main/EXAMPLES.md#syncguard-deadlines\n"
    ).encode()
    return result


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--check", action="store_true", help="Compare the existing ZIP to the build."
    )
    args = parser.parse_args()
    expected = files()
    stream = BytesIO()
    if not args.check:
        with ZipFile(stream, "w") as archive:
            for name, body in expected.items():
                entry = ZipInfo(name)
                entry.create_system = 3
                entry.external_attr = 0o100644 << 16
                archive.writestr(entry, body, compress_type=ZIP_DEFLATED)
    with ZipFile(ZIP if args.check else stream) as archive:
        if archive.namelist() != list(expected):
            raise ValueError("Unexpected ZIP contents")
        for name, body in expected.items():
            if archive.read(name) != body:
                raise ValueError(f"Rebuild the archive. {name} has changed.")
    if not args.check:
        ZIP.write_bytes(stream.getvalue())
    print(f"Verified {len(expected)} offline files.")


if __name__ == "__main__":
    main()
