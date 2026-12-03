"""Turn a capture directory (see capture.py) into the static screens under screens/."""

import json
import os
import pathlib
import re
import shutil
import sys
import urllib.parse

ROOT = pathlib.Path(__file__).resolve().parents[1]
REPO = pathlib.Path(os.environ.get("CC_REPO", ROOT.parent / "command-center")).expanduser()
SCREENS = ROOT / "screens"
GOLDEN = REPO / "internal/web/testdata"

FETCH_SHIM = """<script>
  window.fetch = (function (real) {
    return function (url, opts) {
      var s = String(url);
      if (s.indexOf("/graph.json") === 0) return real("../data/graph.json");
      if (s.indexOf("/launch/candidates") === 0) return real("../data/candidates.json");
      return real(url, opts);
    };
  })(window.fetch);
  document.addEventListener("submit", function (e) {
    e.preventDefault();
    if (e.target.id === "launch" || e.submitter && e.submitter.value === "launch") location.href = "launch-modal.html";
  });
</script>"""


def sanitize(html: str) -> str:
    html = re.sub(r"cc-demo-\d+", "acme", html)
    html = re.sub(r"/private/var/folders/[^\"<\s]*?/acme/", "~/cc/acme/", html)
    html = html.replace('stored || (dark ? "dark" : "light")', '"light"')
    html = html.replace('querySelectorAll("time[datetime]")', 'querySelectorAll("time[data-live]")')
    return html


def relink(html: str, detail_url: str) -> str:
    html = html.replace('href="/assets/app.css"', 'href="../assets/app.css"')
    html = re.sub(r'<script src="/assets/(htmx|sse)\.min\.js"></script>\n?', "", html)
    html = html.replace('src="/assets/dist/', 'src="../assets/dist/')
    html = html.replace("</head>", FETCH_SHIM + "\n</head>", 1)

    routes = {
        "/features": "repos.html",
        "/?view=board": "board.html",
        "/?view=graph": "graph.html",
        "/insights": "insights.html",
        "/": "board.html",
    }

    def href(m: re.Match) -> str:
        target = m.group(1).replace("&amp;", "&")
        if target in routes:
            return f'href="{routes[target]}"'
        query = urllib.parse.parse_qs(urllib.parse.urlparse(target).query)
        if query.get("repo") == ["acme/web"]:
            return 'href="repo-scoped.html"'
        if query.get("feature") == ["billing"]:
            return 'href="feature-scoped.html"'
        if query.get("sel") == [detail_url]:
            return 'href="detail.html"'
        if target.startswith("/"):
            return 'href="#"'
        return m.group(0)

    html = re.sub(r'href="(/[^"]*)"', href, html)

    def select(m: re.Match) -> str:
        query = urllib.parse.parse_qs(urllib.parse.urlparse(m.group(1).replace("&amp;", "&")).query)
        dest = "detail.html" if query.get("sel") == [detail_url] else "board.html"
        return f'{m.group(0)} onclick="location.href=\'{dest}\'"'

    html = re.sub(r'hx-get="(/board\?sel=[^"]*)"', select, html)
    return html.replace('hx-get="/board" hx-push-url="/"', 'hx-get="/board" hx-push-url="/" onclick="location.href=\'board.html\'"')


def inject_modal(page: str, fragment: str) -> str:
    fragment = fragment.replace('href="/features"', 'href="feature-scoped.html"').replace('href="/"', 'href="feature-scoped.html"')
    return page.replace('<div id="launch-modal"></div>', f'<div id="launch-modal">{fragment}</div>', 1)


def states_page(repos: str) -> str:
    refused = (GOLDEN / "masthead_refused_repos.golden.html").read_text()
    masthead = re.search(r'<div id="masthead".*?\n</div>\n', refused, re.S)
    if masthead:
        repos = re.sub(r'<div id="masthead".*?\n</div>\n', lambda _: masthead.group(0), repos, count=1, flags=re.S)
    banners = "\n".join(
        (GOLDEN / f"banner_{name}.golden.html").read_text()
        for name in ("pending", "cloning", "ready_file", "ready_defaults",
                     "refused_merge", "refused_branch", "refused_clone", "refused_toml", "untracked")
    )
    return re.sub(r'(<main id="main"[^>]*>)', lambda m: f"{m.group(1)}\n{banners}", repos, count=1)


def main(capture: pathlib.Path) -> None:
    SCREENS.mkdir(parents=True, exist_ok=True)
    (ROOT / "data").mkdir(exist_ok=True)
    shutil.copy(REPO / "internal/web/assets/dist/app.css", ROOT / "assets/app.css")
    shutil.copy(capture / "graph.json", ROOT / "data/graph.json")
    shutil.copy(capture / "candidates.json", ROOT / "data/candidates.json")
    for data in (ROOT / "data").glob("*.json"):
        data.write_text(sanitize(data.read_text()))

    detail_url = json.loads((capture / "meta.json").read_text())["detail"]
    pages = {p.stem: p.read_text() for p in capture.glob("*.html") if ".fragment" not in p.name}
    pages["launch-modal"] = inject_modal(pages["feature-scoped"], (capture / "feature-modal.fragment.html").read_text())
    pages["repo-states"] = states_page(pages["repos"])
    for name, html in pages.items():
        (SCREENS / f"{name}.html").write_text(relink(sanitize(html), detail_url))
        print("wrote", SCREENS / f"{name}.html")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]))
