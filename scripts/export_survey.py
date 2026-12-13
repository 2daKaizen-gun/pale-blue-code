"""Export the finished survey to a small JSON the site can show without a backend.

The survey's results live in ``backend/cache`` (gitignored, ~1 GB), so the public site could only
show them while the backend was running -- which it usually is not. This writes the part a reader
needs (what each searched star turned out to be, and how small a planet its curve could have shown)
to ``frontend/src/data/survey.json``, which is committed.

It *only reads caches*: never fetches, never re-runs a search. The dispositions come from
tally_hunt and the sensitivities from rank_by_sensitivity, so this file cannot disagree with them.

The default pools are the five sectors of the final report (102-106). Re-run it after searching
more of them; the frontend test that pins the report's totals will then ask for a decision.

Run from anywhere, in the checkout that holds the cache:
    python scripts/export_survey.py
"""

import argparse
import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "backend"))
sys.path.insert(0, str(ROOT / "scripts"))

from services import monotransit as mt   # noqa: E402

from rank_by_sensitivity import rank_by_sensitivity   # noqa: E402
from completeness_hunt import _measured_floor   # noqa: E402
from tally_hunt import _disposition_from_cache   # noqa: E402

DATA = ROOT / "backend" / "data"
REPORT_SECTORS = (102, 103, 104, 105, 106)
OUT = ROOT / "frontend" / "src" / "data" / "survey.json"
SCHEMA = "pale-blue-code/survey@1"


def _significant_events(tic: int) -> list[dict]:
    """Every significant event of a searched star: its strength and the checks it failed.

    Call only for a star whose cache ``_disposition_from_cache`` has already accepted as valid.
    """
    stored = json.loads(mt._mono_cache_path("tic-%d" % tic).read_text(encoding="utf-8"))
    events = [{
        "significance": round(c["significance"], 1),
        "failed": [ch["name"] for ch in c["checks"] if not ch["passed"]],
    } for c in stored["result"]["candidates"] if c["significant"]]
    return sorted(events, key=lambda e: -e["significance"])


def build_survey(pools: list[dict]) -> dict:
    """Join pools and caches into the exported document. Pure over what is on disk.

    A star that appears in several sector pools is one star (one cache, one verdict), so it is
    listed once with every sector it was drawn from. Unsearched stars are counted, never listed.
    """
    stars: dict[int, dict] = {}
    sectors = []
    for pool in pools:
        searched = 0
        for s in pool["stars"]:
            tic = int(s["tic"])
            if tic not in stars:
                res = _disposition_from_cache("tic-%d" % tic)
                if res is None:
                    continue
                stars[tic] = {
                    "tic": tic,
                    "sectors": [],
                    "constellation": s.get("constellation"),
                    "radius": s.get("radius"),
                    "disposition": res[0],
                    "events": _significant_events(tic),
                }
            stars[tic]["sectors"].append(pool["latest_sector"])
            searched += 1
        sectors.append({"sector": pool["latest_sector"], "pool": len(pool["stars"]),
                        "searched": searched})

    floors = [(t, s["radius"], _measured_floor("tic-%d" % t)) for t, s in stars.items()]
    ranked = rank_by_sensitivity(floors)   # sharpest curve first; that is the order we list in
    out = []
    for r in ranked:
        star = stars[r["tic"]]
        # Three decimals, not two: at two, a 4.00x star rounds down across the 4.0 size bin.
        star["minRearth"] = round(r["min_rearth"], 3) if r["min_rearth"] is not None else None
        star["radius"] = round(star["radius"], 3) if star["radius"] else None
        out.append(star)
    return {"schema": SCHEMA, "sectors": sectors, "stars": out}


def main() -> None:
    ap = argparse.ArgumentParser(description="Export the survey's results for the static site.")
    ap.add_argument("--pool", nargs="+",
                    default=[str(DATA / ("pool_s%04d.json" % n)) for n in REPORT_SECTORS])
    ap.add_argument("--out", default=str(OUT))
    args = ap.parse_args()

    survey = build_survey([json.loads(Path(p).read_text(encoding="utf-8")) for p in args.pool])
    if not survey["stars"]:
        raise SystemExit("no searched stars on disk -- is backend/cache in this checkout? "
                         "Nothing written.")

    # One star per line: small enough to ship, and a later re-export diffs readably.
    head = json.dumps({k: v for k, v in survey.items() if k != "stars"}, ensure_ascii=False)
    rows = ",\n".join(json.dumps(s, ensure_ascii=False, separators=(",", ":"))
                      for s in survey["stars"])
    out = Path(args.out)
    with out.open("w", encoding="utf-8", newline="\n") as f:
        f.write('%s, "stars": [\n%s\n]}\n' % (head[:-1], rows))

    events = [e for s in survey["stars"] for e in s["events"]]
    print("%d stars, %s" % (len(survey["stars"]),
                            dict(Counter(s["disposition"] for s in survey["stars"]))))
    print("%d significant events; failed checks: %s"
          % (len(events), dict(Counter(f for e in events for f in e["failed"]))))
    print("wrote %s (%.0f KB)" % (out, out.stat().st_size / 1024))


if __name__ == "__main__":
    main()
