#!/usr/bin/env python3
from pathlib import Path
from urllib.parse import quote

root = Path(__file__).resolve().parent
html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "styles.css").read_text(encoding="utf-8")
js = (root / "app.js").read_text(encoding="utf-8")
favicon = (root / "favicon.svg").read_text(encoding="utf-8")

html = html.replace(
    '<link rel="stylesheet" href="./styles.css" />',
    f"<style>\n{css}\n</style>",
)
html = html.replace(
    '<script src="./app.js"></script>',
    f"<script>\n{js}\n</script>",
)
html = html.replace(
    '<link rel="icon" href="./favicon.svg" type="image/svg+xml" />',
    f'<link rel="icon" href="data:image/svg+xml,{quote(favicon)}" type="image/svg+xml" />',
)

(root / "share.html").write_text(html, encoding="utf-8")
(root / "share-link.txt").write_text("data:text/html;charset=utf-8," + quote(html) + "\n", encoding="utf-8")
print("updated share.html and share-link.txt")
