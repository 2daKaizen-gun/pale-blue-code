"""build_debris_snapshot.build_snapshot — catalog rows to the /debris file, without the network."""

import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent / "scripts"))

from build_debris_snapshot import build_snapshot  # noqa: E402


def _row(**over) -> dict:
    row = {
        "OBJECT_NAME": "SL-8 R/B", "OBJECT_ID": "1975-072B", "NORAD_CAT_ID": "8128",
        "EPOCH": "2026-12-12T12:00:00.000000", "MEAN_MOTION": "14.0", "ECCENTRICITY": "0.002",
        "INCLINATION": "74.05", "RA_OF_ASC_NODE": "10.0", "ARG_OF_PERICENTER": "20.0",
        "MEAN_ANOMALY": "30.0",
    }
    return {**row, **over}


def test_keeps_only_the_two_rocket_kinds():
    snap = build_snapshot([
        _row(),
        _row(OBJECT_NAME="SL-14 R/B", NORAD_CAT_ID="11"),
        _row(OBJECT_NAME="SL-16 R/B", NORAD_CAT_ID="12"),
        _row(OBJECT_NAME="SL-8 DEB", NORAD_CAT_ID="13"),
    ])
    assert [(i["id"], i["kind"]) for i in snap["items"]] == [(11, "SL-14"), (8128, "SL-8")]


def test_altitudes_come_from_the_mean_motion():
    # 14 revolutions a day is a semi-major axis of 7271 km, i.e. 893 km up on average.
    item = build_snapshot([_row()])["items"][0]
    assert (item["perigeeKm"] + item["apogeeKm"]) / 2 == pytest.approx(893, abs=1)
    assert item["apogeeKm"] - item["perigeeKm"] == pytest.approx(2 * 7271 * 0.002, abs=1)
    assert item["launchYear"] == 1975


def test_every_position_is_moved_to_the_newest_epoch():
    # Six hours earlier at 14 rev/day is 3.5 revolutions: half a turn on from 30 degrees.
    early = _row(NORAD_CAT_ID="1", EPOCH="2026-12-12T06:00:00.000000")
    newest = _row(NORAD_CAT_ID="2")
    snap = build_snapshot([early, newest])
    assert snap["epoch"] == "2026-12-12T12:00:00Z"
    assert [i["meanAnomalyDeg"] for i in snap["items"]] == [210.0, 30.0]


def test_elongated_orbits_are_left_out_and_counted():
    snap = build_snapshot([_row(), _row(NORAD_CAT_ID="9", ECCENTRICITY="0.2")])
    assert [i["id"] for i in snap["items"]] == [8128]
    assert snap["skippedElongated"] == 1


def test_no_matching_rows_is_empty_not_a_crash():
    assert build_snapshot([_row(OBJECT_NAME="OTHER")])["items"] == []
