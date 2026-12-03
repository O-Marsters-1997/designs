"""Capture the pages of a running `cc demo` into a directory for convert.py to read."""
import json, sys, urllib.request, urllib.parse, os
B = sys.argv[2] if len(sys.argv) > 2 else "http://127.0.0.1:7791"
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
def get(path, hx=False):
    req = urllib.request.Request(B + path, headers={"HX-Request": "true"} if hx else {})
    return urllib.request.urlopen(req).read().decode()
g = json.loads(get("/graph.json"))
rows = []
for grp in g:
    rows += ([grp["root"]] if grp.get("root") else []) + (grp.get("children") or [])
for r in rows: print(r["tone"], r["state"], r["alive"], r["feature"], r["url"].split("github.com/")[1], r["title"])
alive = [r for r in rows if r["alive"]] or [r for r in rows if r["tone"] == "live"]
launchable = [r for r in rows if r["verbs"] and "launch" in r["verbs"]]
q = urllib.parse.quote
pages = {
  "board": "/", "graph": "/?view=graph", "repos": "/features", "insights": "/insights",
  "repo-scoped": "/?repo=acme/web", "feature-scoped": "/?feature=billing",
}
if alive: pages["detail"] = "/?sel=" + q(alive[0]["url"], safe="")
for name, p in pages.items():
    open(f"{out}/{name}.html", "w").write(get(p))
open(f"{out}/graph.json", "w").write(json.dumps(g, indent=1))
if launchable:
    t = launchable[0]["url"]
    open(f"{out}/launch-modal.fragment.html", "w").write(get("/launch/candidates?ticket=" + q(t, safe=""), hx=True))
feats = sorted({r["feature"] for r in rows})
open(f"{out}/feature-modal.fragment.html", "w").write(get("/launch/candidates?feature=" + q(feats[0]), hx=True))
json.dump({"detail": alive[0]["url"] if alive else ""}, open(f"{out}/meta.json", "w"))
