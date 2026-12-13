"""export_survey.build_survey — the file the public site shows must say what the caches say.

Synthetic cache files in the real cache dir, created and removed here (the test_tally_hunt pattern).
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent / "scripts"))

import export_survey  # noqa: E402
from test_tally_hunt import _event, _write_fetched_only, _write_searched  # noqa: E402


def _pool(sector: int, *tics: int) -> dict:
    return {"latest_sector": sector,
            "stars": [{"tic": t, "constellation": "Lyra", "radius": 0.2} for t in tics]}


def test_lists_only_searched_stars_and_counts_the_rest():
    quiet, unsearched, missing = 990000011, 990000012, 990000013
    created: list[Path] = []
    try:
        created += _write_searched(quiet, [])
        created += _write_fetched_only(unsearched)
        survey = export_survey.build_survey([_pool(103, quiet, unsearched, missing)])

        assert [s["tic"] for s in survey["stars"]] == [quiet]
        assert survey["sectors"] == [{"sector": 103, "pool": 3, "searched": 1}]
        star = survey["stars"][0]
        assert star["disposition"] == "no_event"
        assert star["events"] == []
        assert star["minRearth"] > 0   # sensitivity travels with every "nothing here"
    finally:
        for p in created:
            p.unlink(missing_ok=True)


def test_a_star_in_two_pools_is_one_star():
    shared = 990000014
    created: list[Path] = []
    try:
        created += _write_searched(shared, [])
        survey = export_survey.build_survey([_pool(104, shared), _pool(105, shared)])

        assert len(survey["stars"]) == 1
        assert survey["stars"][0]["sectors"] == [104, 105]
        assert [s["searched"] for s in survey["sectors"]] == [1, 1]
    finally:
        for p in created:
            p.unlink(missing_ok=True)


def test_every_significant_event_is_kept_strongest_first_with_its_failed_checks():
    tic = 990000015
    created: list[Path] = []
    try:
        created += _write_searched(tic, [
            _event(candidate=False, significant=True, significance=6.04, failed=("edge",)),
            _event(candidate=False, significant=False, significance=1.2),
            _event(candidate=False, significant=True, significance=41.26, failed=("symmetry",)),
        ])
        star = export_survey.build_survey([_pool(104, tic)])["stars"][0]

        assert star["disposition"] == "rejected"
        assert star["events"] == [
            {"significance": 41.3, "failed": ["symmetry"]},
            {"significance": 6.0, "failed": ["edge"]},
        ]
    finally:
        for p in created:
            p.unlink(missing_ok=True)
