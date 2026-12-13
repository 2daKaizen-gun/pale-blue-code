"""Build the rocket-body snapshot behind the /debris page.

Takes the SL-8 and SL-14 rocket bodies out of CelesTrak's public catalog and writes their orbits to
``frontend/src/data/debris.json``, which is committed. The app reads only that file: a visitor
never contacts CelesTrak.

Each object's orbit is measured at its own moment, up to about a day apart, and these objects
circle the Earth in under two hours. Stored as they come, their positions would belong to different
moments. So every mean anomaly is carried forward to one common epoch, the newest in the file.
Only that angle is moved: the slow drift of the orbital planes over a day (a degree or two) is
ignored, like the other perturbations. This is a picture of the orbits, not a prediction.

    python scripts/build_debris_snapshot.py
    python scripts/build_debris_snapshot.py --csv saved.csv    # re-run without downloading

CelesTrak updates this data a few times a day and asks people not to fetch it more often than that.
"""

import argparse
import csv
import io
import json
import math
import urllib.request
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

URL = "https://celestrak.org/NORAD/elements/gp.php?NAME=R/B&FORMAT=CSV"
OUT = Path(__file__).resolve().parents[1] / "frontend" / "src" / "data" / "debris.json"
KINDS = {"SL-8 R/B": "SL-8", "SL-14 R/B": "SL-14"}

MU = 398600.4418       # km^3/s^2
EARTH_KM = 6378.137
MAX_APOGEE_KM = 2000   # above this the orbit is elongated and the page's rule does not fit it
MIN_ITEMS = 300        # far fewer than this means the source changed, not the sky


def _epoch(row: dict) -> datetime:
    return datetime.fromisoformat(row["EPOCH"]).replace(tzinfo=timezone.utc)


def build_snapshot(rows: list[dict]) -> dict:
    """Catalog rows -> the document the page reads. Pure: no network, no files."""
    rows = [r for r in rows if r["OBJECT_NAME"] in KINDS]
    if not rows:
        return {"source": "CelesTrak", "epoch": None, "skippedElongated": 0, "items": []}

    epoch = max(_epoch(r) for r in rows)
    items, skipped = [], 0
    for r in rows:
        revs_per_day, ecc = float(r["MEAN_MOTION"]), float(r["ECCENTRICITY"])
        n = revs_per_day * 2 * math.pi / 86400            # rad/s
        a = (MU / n ** 2) ** (1 / 3)
        perigee, apogee = a * (1 - ecc) - EARTH_KM, a * (1 + ecc) - EARTH_KM
        if apogee > MAX_APOGEE_KM:
            skipped += 1
            continue
        days = (epoch - _epoch(r)).total_seconds() / 86400
        items.append({
            "id": int(r["NORAD_CAT_ID"]),
            "kind": KINDS[r["OBJECT_NAME"]],
            "launchYear": int(r["OBJECT_ID"][:4]),
            "perigeeKm": round(perigee),
            "apogeeKm": round(apogee),
            "ecc": round(ecc, 5),
            "incDeg": round(float(r["INCLINATION"]), 2),
            "raanDeg": round(float(r["RA_OF_ASC_NODE"]), 2),
            "argpDeg": round(float(r["ARG_OF_PERICENTER"]), 2),
            "meanAnomalyDeg": round((float(r["MEAN_ANOMALY"]) + 360 * revs_per_day * days) % 360, 2),
        })
    items.sort(key=lambda i: i["id"])
    return {"source": "CelesTrak", "epoch": epoch.strftime("%Y-%m-%dT%H:%M:%SZ"),
            "skippedElongated": skipped, "items": items}


def main() -> None:
    ap = argparse.ArgumentParser(description="Build the rocket-body snapshot for /debris.")
    ap.add_argument("--csv", help="read a saved CelesTrak CSV instead of downloading")
    ap.add_argument("--out", default=str(OUT))
    args = ap.parse_args()

    if args.csv:
        text = Path(args.csv).read_text(encoding="utf-8")
    else:
        req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=120) as res:
            text = res.read().decode("utf-8")

    snap = build_snapshot(list(csv.DictReader(io.StringIO(text))))
    items = snap["items"]
    if len(items) < MIN_ITEMS:
        raise SystemExit("only %d rocket bodies found -- has the source's format changed? "
                         "Nothing written." % len(items))

    # One object per line, so a refreshed snapshot diffs readably.
    head = json.dumps({k: v for k, v in snap.items() if k != "items"})
    body = ",\n".join(json.dumps(i, separators=(",", ":")) for i in items)
    out = Path(args.out)
    with out.open("w", encoding="utf-8", newline="\n") as f:
        f.write('%s, "items": [\n%s\n]}\n' % (head[:-1], body))
    print("%d rocket bodies %s, %d elongated orbits left out, epoch %s, %.0f KB"
          % (len(items), dict(Counter(i["kind"] for i in items)), snap["skippedElongated"],
             snap["epoch"], out.stat().st_size / 1024))


if __name__ == "__main__":
    main()
