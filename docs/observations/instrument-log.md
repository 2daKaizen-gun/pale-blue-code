# Instrument log: the monotransit detector on real plausible dwarfs

> A running record of what our single-transit detector does when we run it on real light curves.
> It logs observations, not features. Started 2026-08-05, the day we first fetched a plausible
> dwarf's real light curve from MAST.
>
> **What this is for.** For most of Phase 11 we built code to describe a surviving event, but we had
> never produced one from real data. This log is the step described in
> `docs/vision/finding-our-own-planet.md` §8: run the tool on real stars and write down exactly what
> it does, including every empty result, every candidate, and every place it breaks. A quiet star is
> a result, not a failure.

## The targets

The 16 plausible dwarfs from the frontier-pool triage (`fetch_plan`): stars where a *detectable*
single transit could be a planet rather than a star. Sorted by smallest detectable planet.

**All 16 fetched and searched (2026-08-07).** Zero candidates. Sorted by smallest detectable planet.

| # | star | min planet (R♃) | events | disposition |
|---|------|-----------------|--------|-------------|
| 1 | TIC 156004112 | ≥ 0.60 | 1 | insignificant (blip, sig 0.06 « 4.0) |
| 2 | TIC 231631019 | ≥ 0.61 | 2 | insignificant (both events far below floor) |
| 3 | TIC 352402781 | ≥ 0.65 | **0** | no single transit (quiet) |
| 4 | TIC 365725318 | ≥ 0.71 | **0** | no single transit (quiet) |
| 5 | TIC 219990936 | ≥ 1.06 | 3 | insignificant (sig ≈ 0) |
| 6 | TIC 404034859 | ≥ 1.09 | **0** | no single transit (quiet) |
| 7 | TIC 156016697 | ≥ 1.10 | **0** | no single transit (quiet) |
| 8 | TIC 219306160 | ≥ 1.17 | 1 | insignificant (sig 0.00) |
| 9 | TIC 396167830 | ≥ 1.34 | 1 | insignificant (sig 0.08) |
| 10 | TIC 156084350 | ≥ 1.35 | **0** | no single transit (quiet) |
| 11 | TIC 372203352 | ≥ 1.38 | 1 | insignificant (sig 0.02) |
| 12 | TIC 372066117 | ≥ 1.43 | **0** | no single transit (quiet) |
| 13 | TIC 341460220 | ≥ 1.51 | **0** | no single transit (quiet) |
| 14 | TIC 352404492 | ≥ 1.54 | 1 | **rejected: sig 74, failed edge + symmetry** |
| 15 | TIC 374347620 | ≥ 1.71 | 1 | insignificant (sig 0.03) |
| 16 | TIC 382252939 | ≥ 1.95 | **0** | no single transit (quiet) |

**Tally of the 16 planet-size targets:** 8 quiet (no event) · 7 insignificant blips · 1 rejected · **0 candidates.**
Three giants (`too_big`) that happened to be cached were also searched: TIC 469906369 (sig 11.7, edge+symmetry),
TIC 102029734 (sig 14.2, edge), TIC 253825414 (insignificant). None of their dips became candidates, as expected.

## Runs

### TIC 365725318, 2026-08-05: 0 events (quiet)

```
depth_floor: 0.51%   (a single transit shallower than this could not clear the significance cut)
events found: 0
```

The first real plausible dwarf we ran. The detector found no single-transit event and reported
that; it did not make anything up. Most stars in this search will look like this. A quiet star is
the baseline a real detection would have to stand out from, and we record it as a result.

### TIC 156004112, 2026-08-05: 1 event, insignificant (the best target)

```
depth_floor:  0.046%   (a very clean curve — sensitive to a transit as shallow as ~0.05%)
events found: 1
  event: t0 = 2106.91 (BTJD), depth ~0.000%, duration 2.4 h, significance 0.06  ->  NOT a candidate
```

This is our smallest-planet target, and its light curve is the cleanest so far (floor 0.046%). The
search found one event, but its depth is essentially zero and its significance is 0.06, far below
the `_SIG_MIN = 4.0` detection floor. The sub-11-1 significance check rejected it before the shape
gates ran. On real data the tool did what it was built to do: it did not call a blip a candidate.
(About 30% of cadences were masked by the SPOC quality flags. Real data is not clean, and the loader
applies the mask.)

*What the readout should say in one line:* **"Sensitive to 0.05%. One blip, correctly rejected as
insignificant. Quiet."** Right now the hunt page makes a person put that together from five separate
panels. The redesign should say it in one sentence, with the evidence one click away.

---

### TIC 231631019, 2026-08-05: 2 events, 0 candidates

```
depth_floor:  2.80%   (a noisier curve — only a deep transit could have cleared here)
events found: 2
  ev0: t0 = 4183.70, depth 0.011%, dur 19.2 h, sig 0.07  ->  failed the symmetry gate
  ev1: t0 = 4194.63, depth 0.004%, dur  2.4 h, sig 0.007 ->  insignificant
```

Two events, both rejected. The first, a broad 19-hour dip, failed the *symmetry* check: it is an
asymmetric ramp, which points to a systematic rather than a transit. The second was far below the
significance floor. The gate we nearly deleted in sub-10-3 worked on real data again.

### TIC 352402781, 2026-08-05: 0 events (quiet)

```
depth_floor:  0.040%   (a very clean curve)
events found: 0
```

A clean, sensitive curve with nothing in it. Quiet, recorded as a result.

---

### TIC 352404492, 2026-08-07: 1 event, sig 74, REJECTED (the shape gates catch a big one)

```
depth_floor:  0.03%   (a clean, very sensitive curve)
events found: 1
  event: sig 74.30  ->  FAILED edge + symmetry  ->  NOT a candidate
```

The most important run in this log. A *planet-size target*, one of the 16 dwarfs where a real
transit could be a planet, produced a very strong single event: significance **74**, far above the
`_SIG_MIN = 4.0` floor. On significance alone it would have passed. The shape gates stopped it. It
failed **edge** (the dip sits on a segment boundary, where the spacecraft's own systematics show up)
*and* **symmetry** (an asymmetric ramp, not the clean U of a transit). sub-10-3 nearly deleted these
checks as over-engineering. Here, on real data, they kept a significance-74 artifact from being
called a candidate. This is why the shape gates exist: significance is necessary but never enough.

(Two cached giants showed the same thing: TIC 102029734 at sig 14 and TIC 469906369 at sig 12, both
rejected by edge. Deep systematics on bright stars, correctly turned away.)

---

## Tally: the bright pool's dwarfs (2026-08-07)

**16 planet-size targets, all fetched and searched. Zero candidates.**

- **8 quiet** (no single-transit event at all),
- **7 insignificant** (an event appeared but stayed below the significance floor, so it is noise),
- **1 rejected** (TIC 352404492: a significance-74 event, rejected by the shape gates).

Nothing survived. This is what a real single-transit search usually looks like: most stars are
quiet, and the one strong event was an instrument artifact the gates caught. We did not invent or
inflate anything. The empty result is the finding. It shows the noise floor a real detection would
have to clear, and it shows the tool does not report something when nothing is there. If a planet
is hiding in these curves, it is shallower than these floors or sits in a data gap. Finding it would
take better data, not a bolder claim.

---

## The pool rebuilt: 50 dwarfs, and a first M-dwarf batch (2026-08-11)

Most of the bright pool above was the wrong kind of star. It was ranked by *brightness*, and bright
TESS stars are mostly giants, so only 16 of 50 were planet-size targets. sub-11-14 rebuilt the
selection for the hunt (`select_for_hunt`): smallest stars first, as long as they are bright enough
to search. The same sector 104 now gives **50 planet-size targets out of 50**, with 0 giants. The
smallest are real **M dwarfs** (R ~0.15–0.30 R_sun), where the detection floor corresponds to a
planet as small as ~0.09–0.16 R_jup, roughly **1–2 Earth radii**. The bright pool's best target
bottomed out at 0.60 R_jup (~7 Earth radii). For the first time the pool covers stars where a small
planet could actually show up.

**First batch: the 10 smallest M dwarfs fetched and searched.** (37 targets are still waiting to be
fetched and are listed as `not_fetched`.)

| star | R (R_sun) | events | disposition |
|------|-----------|--------|-------------|
| TIC 469981019 | 0.15 | 0 | no single transit (quiet) |
| TIC 120506718 | 0.19 | 0 | no single transit (quiet) |
| TIC 352438054 | 0.19 | 0 | no single transit (quiet) |
| TIC 370142187 | 0.22 | 1 | **rejected: sig 13.6, failed edge + symmetry** |
| TIC 142216895 | 0.25 | 1 | insignificant (sig −0.02) |
| TIC 394481268 | 0.26 | 0 | no single transit (quiet) |
| TIC 322051865 | 0.29 | 0 | no single transit (quiet) |
| TIC 79491341  | 0.29 | 0 | no single transit (quiet) |
| TIC 49594649  | 0.30 | 0 | no single transit (quiet) |
| TIC 77111302  | 0.56 | 1 | insignificant (sig 0.06) |

**Tally of the 10 M dwarfs:** 7 quiet · 2 insignificant · 1 rejected · **0 candidates.**

The rejection follows the same pattern for the third time. TIC 370142187, an R=0.22 M dwarf and one
of the smallest targets, produced a **significance-13.6** single event, well above the floor. The
shape gates caught it with **edge + symmetry**: an asymmetric ramp on a segment boundary, a
systematic rather than a transit. On the smallest and most planet-friendly stars searched so far, the
strongest event was still an instrument artifact, and the tool rejected it. Zero candidates. The
search now reaches Earth-size sensitivity on real M dwarfs, and so far those stars are quiet.

### Second batch: 10 more dwarfs (2026-08-12)

Fetched and searched the next 10 planet-size dwarfs. Same pattern: **3 quiet, 6 insignificant, 1
rejected, 0 candidates.**

- **TIC 100918677, sig 20.6, REJECTED** (edge + symmetry). The second strong artifact the shape gates
  caught in the dwarf pool. Its significance was well above the floor; its shape showed it was a
  systematic.
- **TIC 91636864, sig 4.98, insignificant.** Going by the significance number alone, this looked like
  the closest call in the search: `_SIG_MIN_MONO = 5.0`, and the event landed at **4.98**, just under
  the line. On a second look, the number is not what matters. The dip sits **0.075 days from a
  segment boundary** (within one transit duration, 0.1 d), so it **also fails the edge gate**. It has
  the same downlink/momentum-dump boundary signature as the sig-13.6 and sig-20.6 events, only weaker.
  It is not a transit-like event that just missed on significance. It is a faint edge artifact that
  fails on *two independent* counts. The correct reading is "an instrument-boundary blip, below
  threshold and rejected on shape," not a near miss. (The floor did hold at a close value, which is
  worth noting, but that is the smaller point.)
- The other eight: quiet, or blips far below the floor.

**Cumulative dwarf-pool tally (20 of 50 searched):** 10 quiet · 8 insignificant · 2 rejected
(sig 13.6, sig 20.6, both edge+symmetry) · **0 candidates.** Thirty targets are still waiting to be
fetched, listed as `not_fetched`. Twenty real M/K dwarfs searched at Earth-to-Neptune sensitivity,
and nothing there: every strong event was an instrument artifact. The one event near the floor
(TIC 91636864, sig 4.98) turned out on a second look to be another edge-boundary blip, below
threshold *and* rejected on shape, not a real transit 0.02 short. This is what a real search mostly
returns.

### Third batch: 10 more dwarfs (2026-08-12)

Fetched the next 10 planet-size dwarfs from MAST and searched them. One of them, TIC 142169644, lost
its MAST connection mid-fetch; it was recorded as `failed` and the batch moved on. Same pattern:
**5 quiet, 3 insignificant, 2 rejected, 0 candidates.** Sorted by smallest detectable planet.

| star | min planet (R♃) | events | disposition |
|------|-----------------|--------|-------------|
| TIC 158532040 | ≥ 0.42 | 1 | **rejected: sig 18.5, failed edge** |
| TIC 370082510 | ≥ 0.43 | **0** | no single transit (quiet) |
| TIC 382523691 | ≥ 0.44 | 1 | insignificant (sig −0.03) |
| TIC 152359002 | ≥ 0.46 | 1 | insignificant (sig 0.03) |
| TIC 1988262284 | ≥ 0.46 | 1 | insignificant (sig 0.05) |
| TIC 293482838 | ≥ 0.46 | 3 | **rejected: sig 6.4, failed edge + symmetry** |
| TIC 206598072 | ≥ 0.47 | **0** | no single transit (quiet) |
| TIC 616335579 | ≥ 0.47 | **0** | no single transit (quiet) |
| TIC 79305434 | ≥ 0.48 | **0** | no single transit (quiet) |
| TIC 220511221 | ≥ 0.49 | **0** | no single transit (quiet) |

Both strong events were edge artifacts again. TIC 158532040 produced a **sig-18.5** dip (depth 1.26%)
on a segment boundary, and edge rejected it. TIC 293482838 had three events; the strongest, **sig
6.4** (above the floor), failed **edge + symmetry**, an asymmetric ramp on a boundary. That makes four
significant single events in the dwarf pool (sig 13.6, 20.6, 18.5, 6.4). **The edge gate caught every
one**, and none became a candidate. The boundary check is doing most of the work.

*This is also the first batch the drilldown can fully explain. Since sub-11-15 the curve view shows
each dip's verdict and the gate it failed, so an edge artifact appears as one on screen. No one has
to work it out by hand, as we had to for the sig-4.98 blip above.*

**Cumulative dwarf-pool tally (30 of 50 searched):** 15 quiet · 11 insignificant · 4 rejected
(all edge, two also symmetry) · **0 candidates.** Twenty targets are still waiting to be fetched,
listed as `not_fetched`. Thirty real M/K dwarfs searched at Earth-to-Neptune sensitivity, and nothing
there: every strong event was an instrument artifact the edge gate caught. A real single-transit
search returns this most of the time.

### Fourth batch: 8 more dwarfs (2026-08-14)

Fetched the next 8 planet-size dwarfs. This included TIC 142169644, whose MAST download had failed in
the third batch and was carried as `failed`; this time the curve came through. Searched all eight.
Same pattern: **2 quiet, 4 insignificant, 2 rejected, 0 candidates.**

| star | min planet (R♃) | events | disposition |
|------|-----------------|--------|-------------|
| TIC 142169644 | ≥ 0.43 | 1 | **rejected: sig 6.02, failed edge + coherence + symmetry** |
| TIC 464271372 | ≥ 0.49 | **0** | no single transit (quiet) |
| TIC 308240938 | ≥ 0.50 | 2 | insignificant (sig 0.11) |
| TIC 364637541 | ≥ 0.53 | 2 | insignificant (sig −0.01) |
| TIC 253690076 | ≥ 0.55 | **0** | no single transit (quiet) |
| TIC 61698163 | ≥ 0.55 | 1 | **rejected: sig 61.99, failed edge + symmetry** |
| TIC 50869431 | ≥ 0.55 | 1 | insignificant (sig −0.05) |
| TIC 217298578 | ≥ 0.55 | 3 | insignificant (sig 0.07) |

The main result is TIC 61698163: a **sig-61.99** dip, by far the strongest single event the dwarf pool
has produced, and still an edge artifact, rejected by edge + symmetry (an asymmetric ramp on a segment
boundary). Strong does not mean real; a downlink discontinuity can be much deeper than any planet.
TIC 142169644, now fetched, had a sig-6.02 dip that failed all three shape gates at once (edge,
coherence, symmetry). That makes six significant single events in the dwarf pool (sig 6.02, 6.4,
13.6, 18.5, 20.6, 61.99). **The edge gate caught every one**, and none became a candidate. The
boundary check is still doing most of the work, and it just caught the strongest event so far.

**Cumulative dwarf-pool tally (41 of 50 searched):** 18 quiet · 17 insignificant · 6 rejected
(all edge; three also symmetry, one also coherence) · **0 candidates.** This count is no longer kept
by hand. `scripts/tally_hunt.py` recomputes it from the caches on disk, and the first run found an
error: the numbered batches added up to 38, but three anchor dwarfs searched earlier in sub-11-12/13
(TIC 156004112, 231631019, 352402781) had never been added to the running total. The real count was
41. The tally now comes from the caches, not from my arithmetic.

### Fifth batch: the last 9 dwarfs; the pool is fully searched (2026-08-14)

Fetched and searched the last 9 pending dwarfs. All 50 stars of the sub-11-14 dwarf pool have now
been searched. This batch: **3 quiet, 5 insignificant, 1 rejected, 0 candidates.**

| star | min planet (R♃) | events | disposition |
|------|-----------------|--------|-------------|
| TIC 143256723 | ≥ 0.57 | **0** | no single transit (quiet) |
| TIC 214013048 | ≥ 0.57 | 1 | insignificant (sig 0.05) |
| TIC 337108370 | ≥ 0.58 | 1 | insignificant (sig −0.00) |
| TIC 60299558 | ≥ 0.59 | 2 | insignificant (sig 0.02) |
| TIC 90720183 | ≥ 0.60 | **0** | no single transit (quiet) |
| TIC 469881695 | ≥ 0.63 | 1 | insignificant (sig 0.05) |
| TIC 219989145 | ≥ 0.63 | 1 | **rejected: sig 11.85, failed edge + symmetry** |
| TIC 253697087 | ≥ 0.63 | **0** | no single transit (quiet) |
| TIC 253630444 | ≥ 0.67 | 2 | insignificant (sig 0.10) |

One more strong event, one more artifact: TIC 219989145 had a **sig-11.85** dip on a segment boundary,
rejected by edge + symmetry. That makes seven significant single events across the pool.

**Final dwarf-pool tally: all 50 of 50 searched (tally_hunt.py, 2026-08-14):**
**21 quiet · 22 insignificant · 7 rejected · 0 candidates.** All seven significant single events
(sig 61.99, 20.64, 18.52, 13.59, 11.85, 6.41, 6.02) were **caught by the edge gate** (six of the seven
also by symmetry, one also by coherence). Not one candidate. Fifty real M/K dwarfs, picked
smallest-first so that an Earth-size transit could in principle show up, searched at Earth-to-Neptune
sensitivity. Every strong event, up to sig 62, was an instrument artifact on a downlink or
momentum-dump boundary. The edge gate does most of the work in this search; without it, seven
systematics would have looked like detections.

The empty result is the finding. A real single-transit search over fifty quiet dwarfs returns this
most of the time; this is what the gap in automated searches looks like when you actually search it.
The next step is not more of this pool but the *next* one: the biweekly GitHub Action rebuilds the
dwarf pool from each new TESS sector, and every new star goes through the same four gates.

*Tally checked with `scripts/tally_hunt.py`; new runs are added as each biweekly sector arrives.*

## The pool widened: 50 → 100 dwarfs from the same sector (2026-08-15)

The 50-dwarf pool was fully searched, but sector 104 had more to offer: it holds ~12,700
un-cataloged 2-min targets, and `select_for_hunt` had kept only the 50 smallest. No new TESS sector
was out yet (sector 105 was still empty on MAST), so the next stars to search were the
*next-smallest* dwarfs of the same sector. Rebuilt the pool at `--n 100`; it is still all planet-size
(`assess_pool`: 100 plausible, 0 too big). 48 of the 50 searched stars carry over into the larger
pool (the seed-10 resample dropped 2, whose verdicts stay recorded in sub-11-16); 52 new dwarfs are
now pending.

### First extension batch: 8 new dwarfs (2026-08-15)

Fetched 9 of the new dwarfs (one MAST connection dropped: TIC 79248089, to retry) and searched the
8 that came through. This batch: **4 quiet, 3 insignificant, 1 rejected, 0 candidates.**

| star | R★ (R☉) | min planet (R♃ / R⊕) | events | disposition |
|------|---------|----------------------|--------|-------------|
| TIC 129138718 | 0.25 | ≥ 0.16 / ≥ 1.7 | **0** | no single transit (quiet) |
| TIC 16909043 | 0.30 | ≥ 0.19 / ≥ 2.1 | 1 | insignificant (sig 0.08) |
| TIC 363404040 | 0.35 | ≥ 0.22 / ≥ 2.4 | **0** | no single transit (quiet) |
| TIC 404030766 | 0.37 | ≥ 0.24 / ≥ 2.6 | 1 | **rejected: sig 41.26, failed symmetry** |
| TIC 291319960 | 0.39 | ≥ 0.24 / ≥ 2.7 | **0** | no single transit (quiet) |
| TIC 143514367 | 0.39 | ≥ 0.25 / ≥ 2.7 | **0** | no single transit (quiet) |
| TIC 118278380 | 0.42 | ≥ 0.26 / ≥ 2.9 | 1 | insignificant (sig 0.04) |
| TIC 156002545 | 0.46 | ≥ 0.29 / ≥ 3.1 | 1 | insignificant (sig −0.02) |

The main result is **TIC 404030766, sig 41.26**: the second-strongest single event in the pool (after
sig 61.99) and **the first significant event the edge gate did not catch.** All seven earlier
artifacts sat on a segment boundary and failed *edge*. This one is in the middle of a segment, an
asymmetric flux ramp, and the *symmetry* gate rejected it on its own. Different gates catch different
artifacts. The shape gates work as a set, and a strong artifact that gets past one is caught by
another. Still no candidate.

**Cumulative tally: 56 of 100 searched (tally_hunt.py, 2026-08-15):**
**24 quiet · 24 insignificant · 8 rejected · 0 candidates.** Eight significant single events across
fifty-six real dwarfs (sig 61.99, **41.26**, 20.64, 18.52, 13.59, 11.85, 6.41, 6.02); seven caught by
edge, and one, the new 41.26, by symmetry. Zero candidates. 44 dwarfs of the larger pool are still
pending; fetching and searching continue in batches.

### Second extension batch: the first candidate, and a fifth check (2026-08-17)

Fetched and searched 20 more dwarfs of the larger pool (two batches of 10; two MAST connections
dropped and were retried). This batch produced the hunt's **first candidate**, and, after a closer
look, our first false positive that we caught ourselves.

**TIC 326691903** had an event that passed all four checks *and* the significance floor: sig 10.86,
`candidate = True`. Before believing it, we looked at the raw light curve. It starts at t = 1657.127
already ~6 % below baseline and rises steadily back to 1.0 over ~0.15 d. This is a typical thermal
recovery ramp at the start of a segment. The search found the deep spike at the very start (sig 48.45,
rejected by **edge**) *and* its neighbour one duration later (sig 10.86). That neighbour sits 0.15 d
from the boundary, just past the edge cutoff, and sits on the recovering ramp, which makes it look
like a 1.1 % "dip." The candidate was the tail of an instrument artifact, not a planet.

None of the four gates could see this. Edge measures only the distance to a boundary, and symmetry
compares ingress with egress *inside* the narrow window, where a slow ramp looks symmetric. So we
added a fifth check, `baseline`: a real transit is a dip below a **flat** local baseline, so the flux
on its two out-of-transit sides must match. We measured the threshold instead of picking one:
injected clean transits differ by ≤ 0.32 × depth between the two sides; this ramp differs by 4.67 ×.
With the new check (cache bumped to `mono-v2`, whole pool searched again), **TIC 326691903 changes from
candidate to rejected**, and the hunt is back to zero candidates.

| star | R★ (R☉) | min planet (R♃ / R⊕) | disposition |
|------|---------|----------------------|-------------|
| TIC 79248089 | 0.30 | ≥ 0.19 / ≥ 2.1 | no single transit (quiet) |
| TIC 326691903 | 0.53 | ≥ 0.33 / ≥ 3.7 | **rejected: first "candidate", a start-of-segment ramp (baseline)** |
| TIC 213475170 | 0.58 | ≥ 0.36 / ≥ 4.0 | no single transit (quiet) |
| TIC 144063051 | 0.60 | ≥ 0.38 / ≥ 4.3 | insignificant (sig 0.07) |
| TIC 469319692 | 0.63 | ≥ 0.39 / ≥ 4.4 | no single transit (quiet) |
| TIC 469940956 | 0.63 | ≥ 0.40 / ≥ 4.5 | no single transit (quiet) |
| TIC 206598073 | 0.65 | ≥ 0.41 / ≥ 4.6 | insignificant (sig 0.05) |
| TIC 393483292 | 0.68 | ≥ 0.43 / ≥ 4.8 | rejected: sig 18.26 (edge, coherence, symmetry) |
| TIC 329099756 | 0.68 | ≥ 0.43 / ≥ 4.8 | rejected: sig 5.69 (edge, symmetry) |
| TIC 1989174735 | 0.69 | ≥ 0.44 / ≥ 4.9 | insignificant (sig −0.06) |
| TIC 381093768 | 0.71 | ≥ 0.45 / ≥ 5.0 | no single transit (quiet) |
| TIC 126303934 | 0.71 | ≥ 0.45 / ≥ 5.0 | no single transit (quiet) |
| TIC 331598534 | 0.73 | ≥ 0.46 / ≥ 5.2 | no single transit (quiet) |
| TIC 63028103 | 0.75 | ≥ 0.47 / ≥ 5.3 | insignificant (sig 0.05) |
| TIC 67643537 | 0.76 | ≥ 0.48 / ≥ 5.4 | no single transit (quiet) |
| TIC 253676019 | 0.76 | ≥ 0.48 / ≥ 5.4 | insignificant (sig −0.10) |
| TIC 212697670 | 0.76 | ≥ 0.48 / ≥ 5.4 | no single transit (quiet) |
| TIC 23924218 | 0.76 | ≥ 0.48 / ≥ 5.4 | **rejected: sig 24.94, failed symmetry alone** |
| TIC 328778970 | 0.76 | ≥ 0.48 / ≥ 5.4 | insignificant (sig 0.02) |
| TIC 80430369 | 0.79 | ≥ 0.50 / ≥ 5.6 | insignificant (sig 0.01) |

Batch: **9 quiet · 7 insignificant · 4 rejected · 0 candidates.** Besides the corrected candidate,
the other notable result is **TIC 23924218, sig 24.94, rejected by symmetry alone**: a second strong
ramp in the middle of a segment, away from any boundary, caught by its shape rather than by edge.
The gates keep showing that they work as a *set*: edge, symmetry, and now baseline each reject events
that no other gate would.

**Cumulative tally: 76 of 100 searched (tally_hunt.py, 2026-08-17, under mono-v2):**
**33 quiet · 31 insignificant · 12 rejected · 0 candidates.** Twelve significant single events across
seventy-six real dwarfs, each one an instrument effect or a systematic, and each named by the gate
that caught it. The first event that passed every gate was an artifact, and the pipeline gained a new
gate from it. Zero candidates. 24 dwarfs of the larger pool are still pending.


### Pool complete: all 100 dwarfs searched (2026-08-18)

The last 24 dwarfs of the larger pool were fetched and searched, so the pool is **fully searched for
the first time: 100 of 100 stars.** This final batch is the *large* end of the smallest-first pool,
radii 0.72–1.02 R☉, so in radius terms their detection floors are the pool's highest, ~5–7 R⊕
(Neptune to sub-Saturn). An Earth-size planet could not show up here; only a sub-Saturn or larger
single transit would have, and none passed the gates.

| star | R★ (R☉) | min planet (R♃ / R⊕) | disposition |
|------|---------|----------------------|-------------|
| TIC 47417325 | 0.72 | ≥ 0.46 / ≥ 5.0 | no single transit (quiet) |
| TIC 469817399 | 0.80 | ≥ 0.50 / ≥ 5.5 | no single transit (quiet) |
| TIC 1923973311 | 0.80 | ≥ 0.51 / ≥ 5.5 | insignificant (sig −0.01) |
| TIC 406244405 | 0.82 | ≥ 0.51 / ≥ 5.6 | no single transit (quiet) |
| TIC 380865605 | 0.82 | ≥ 0.51 / ≥ 5.6 | **rejected: sig 21.25 (edge, symmetry)** |
| TIC 267061191 | 0.83 | ≥ 0.52 / ≥ 5.7 | insignificant (sig 0.02) |
| TIC 466273811 | 0.83 | ≥ 0.52 / ≥ 5.8 | insignificant (sig 0.01) |
| TIC 165124046 | 0.85 | ≥ 0.54 / ≥ 5.9 | insignificant (sig 0.01) |
| TIC 123370808 | 0.86 | ≥ 0.54 / ≥ 5.9 | insignificant (sig −0.03) |
| TIC 143821840 | 0.86 | ≥ 0.54 / ≥ 6.0 | no single transit (quiet) |
| TIC 337559985 | 0.87 | ≥ 0.55 / ≥ 6.0 | insignificant (sig 0.07) |
| TIC 219998026 | 0.92 | ≥ 0.58 / ≥ 6.4 | no single transit (quiet) |
| TIC 25590004 | 0.92 | ≥ 0.58 / ≥ 6.4 | no single transit (quiet) |
| TIC 321067501 | 0.94 | ≥ 0.59 / ≥ 6.5 | no single transit (quiet) |
| TIC 352293031 | 0.95 | ≥ 0.60 / ≥ 6.5 | insignificant (sig 0.01) |
| TIC 381903208 | 0.95 | ≥ 0.60 / ≥ 6.6 | insignificant (sig 0.06) |
| TIC 321068820 | 0.96 | ≥ 0.60 / ≥ 6.6 | insignificant (sig 0.05) |
| TIC 382600415 | 0.96 | ≥ 0.60 / ≥ 6.6 | no single transit (quiet) |
| TIC 412461976 | 0.97 | ≥ 0.61 / ≥ 6.7 | insignificant (sig 0.02) |
| TIC 147425925 | 0.97 | ≥ 0.61 / ≥ 6.7 | insignificant (sig 0.04) |
| TIC 265214924 | 0.99 | ≥ 0.62 / ≥ 6.8 | insignificant (sig 0.03) |
| TIC 424851267 | 0.99 | ≥ 0.62 / ≥ 6.8 | insignificant (sig −0.01) |
| TIC 115273047 | 1.00 | ≥ 0.63 / ≥ 6.9 | insignificant (sig 0.01) |
| TIC 125450206 | 1.02 | ≥ 0.64 / ≥ 7.0 | no single transit (quiet) |

Batch: **9 quiet · 14 insignificant · 1 rejected · 0 candidates.** One new rejection: TIC 380865605,
sig 21.25 (edge, symmetry), the same pattern as every other strong event in the pool, a systematic on
or near a segment boundary caught by the shape gates. The fourteen "insignificant" events are all
sub-σ noise that the significance floor turns away before any shape check is needed.

**Cumulative tally: the full pool (tally_hunt.py, 2026-08-18, under mono-v2):**

```
100 of 100 searched:  42 quiet · 45 insignificant · 13 rejected · 0 candidates

rejected events (loudest first):
  TIC 61698163    sig 61.99   edge, symmetry
  TIC 326691903   sig 48.45   edge          (its second event, sig 10.86 — the former "candidate" —
                                             is rejected by baseline alone)
  TIC 404030766   sig 41.26   symmetry
  TIC 23924218    sig 24.94   symmetry
  TIC 380865605   sig 21.25   edge, symmetry     <- new this batch
  TIC 100918677   sig 20.64   edge, symmetry
  TIC 158532040   sig 18.52   edge
  TIC 393483292   sig 18.26   edge, coherence, symmetry
  TIC 370142187   sig 13.59   edge, symmetry
  TIC 219989145   sig 11.85   edge, symmetry
  TIC 293482838   sig  6.41   edge, symmetry
  TIC 142169644   sig  6.02   edge, coherence, symmetry
  TIC 329099756   sig  5.69   edge, symmetry
```

**What a complete zero-candidate search says.** One hundred planet-size dwarf stars from sector 104,
picked smallest-first so the search reaches Earth-radius planets around the smallest M dwarfs
(R★ 0.15, floor ~1 R⊕) and sub-Saturns around the largest (R★ 1.0, floor ~7 R⊕). All thirteen
significant single events are instrument effects or systematics, each named by the gate that caught
it. Edge and symmetry catch most of them, baseline caught the one that got past the other four, and
coherence helped twice. None survive as candidates. This is what a single-transit hunt over quiet
stars usually looks like: most stars are quiet, strong events almost always come from the telescope,
and a real single transit is rare enough that finding none in a hundred stars is not a failure. It is
a null result stated in full, with the sensitivity that limits it written next to it. The pool is
closed; the next step is a *new* sector.

**Achieved completeness: what the null actually covers (a correction).** The "floor ~1 R⊕ … ~7 R⊕"
line above is the *fiducial* (planning) sensitivity. The real curves are noisier, so the *achieved*
sensitivity is coarser. `completeness_hunt.py` measures it from each star's own depth floor instead of
assuming it. Achieved min detectable planet: best 0.9 R⊕ · median 4.7 R⊕ · worst 33.3 R⊕. Only
**6 of 100** stars had curves clean enough to show an Earth (≤1.25 R⊕), 14 a super-Earth (≤2), 39 a
sub-Neptune (≤4), 54 a Neptune (≤6); 7 were too noisy to show anything planet-size at all. So the
zero-candidate result does *not* mean "no Earths here." It rules out sub-Saturn-and-larger single
transits across most of the pool, and Earth-to-super-Earth transits only on the ~1/7 of stars whose
curves reached that depth. The result means this much and no more, and the sensitivity is written next
to it so no one reads more into it than the data supports.

---

### New sky: the pool moves to TESS sector 105 (2026-08-19)

The sub-11-19 search closed sector 104 as a complete null with stated limits and named the next step:
*a new sector.* It came. Between 2026-08-15 (when sub-11-17 checked 105 and found it empty) and today,
MAST started serving sector 105: 10,985 SPOC 2-min targets, 10,761 of them not in the TOI catalog, so
sky that has not been picked over. The frontier pool was rebuilt from 105 with the same
smallest-first selection: 100 dwarfs, radius 0.165–0.884 R☉ (median 0.623), the smallest an R★ 0.165
M dwarf in Grus (Teff 3008 K). This is not a bigger version of the last pool. It is a different part
of the sky, and we are searching it for the first time.

**First batch: the 8 smallest dwarfs of sector 105.** Fetched (0 failed) and searched:

```
8 of 100 searched:  4 quiet · 3 insignificant · 1 rejected · 0 candidates

  tic-161174286   quiet          R★ 0.165  (the pool's smallest M dwarf — searched, nothing there)
  tic-62020444    quiet
  tic-100606049   quiet
  tic-229142295   quiet
  tic-168726017   insignificant  sig 0.00   baseline
  tic-314017913   insignificant  sig -0.00  baseline
  tic-279314127   insignificant  sig 0.01   baseline
  tic-42071226    rejected       sig 25.0   edge, symmetry
```

The one significant event, TIC 42071226 at sig 25.0, follows the pattern we learned in sector 104:
a strong step caught by edge and symmetry, an instrument effect on a segment boundary, not a transit.
Zero candidates, as expected on eight quiet stars.

**Achieved completeness on this batch.** These are the pool's *smallest* dwarfs, so this is the best
sensitivity we have measured. It comes from each curve's own noise, not the fiducial value:
best 0.6 R⊕ · median 1.7 R⊕ · worst 3.4 R⊕. Three of the eight curves were clean enough to show an
Earth-size single transit, five a super-Earth, all eight a sub-Neptune. So on these particular M
dwarfs the null is strong where it matters: a single Earth-to-super-Earth transit would mostly have
been visible, and there is none. Ninety-two dwarfs of sector 105 are still unsearched; we have only
started on the new sector.

**Second batch: the next 8 dwarfs (16 of 100).** Fetched (0 failed) and searched:

```
+8 this batch:  1 quiet · 5 insignificant · 2 rejected · 0 candidates

  tic-79180677    rejected       sig 27.49  edge
  tic-140142427   rejected       sig 21.04  coherence, symmetry
  tic-143028327   quiet
  (5 insignificant: 290920267, 291065047, 316878455, 197963243, 229141941 — sub-σ, baseline/symmetry)

cumulative: 16 of 100 searched — 5 quiet · 8 insignificant · 3 rejected · 0 candidates
```

Both rejections are the usual instrument pattern, a strong step, caught by edge on one and by
coherence+symmetry on the other. Neither becomes a candidate. Cumulative achieved completeness over
the 16 stays good (these are still the small end of the pool): best 0.6 · median 1.8 R⊕, 4 of 16
clean enough for an Earth, 9 of 16 for a super-Earth, 14 of 16 for a sub-Neptune. Zero candidates
across the first sixteen dwarfs of the new sector; 84 remain.

**Third batch: the next 8 dwarfs (24 of 100).** Fetched (0 failed) and searched:

```
+8 this batch:  6 quiet · 2 insignificant · 0 rejected · 0 candidates

  tic-311403944   quiet
  tic-80261924    quiet
  tic-79661385    quiet
  tic-389727431   quiet
  tic-41976855    quiet
  tic-209450385   quiet
  tic-32399025    insignificant  sig 0.14  baseline
  tic-441323622   insignificant  sig 0.01  baseline

cumulative: 24 of 100 searched — 11 quiet · 10 insignificant · 3 rejected · 0 candidates
```

The quietest batch so far: no event cleared the significance floor, so none of the shape checks
had to run. Six curves have no single-transit event at all, and two have only sub-σ noise that the
floor turns away. Cumulative achieved completeness over the 24 gets worse as we move past the
smallest stars: best 0.6 · median 2.4 R⊕ (was 1.8 over 16); 4 of 24 clean enough for an Earth, 10 of
24 for a super-Earth, 18 of 24 for a sub-Neptune. Zero candidates across the first twenty-four
dwarfs of sector 105; 76 remain.

**Fourth batch: the next 8 dwarfs (32 of 100).** Fetched (0 failed) and searched:

```
+8 this batch:  3 quiet · 3 insignificant · 2 rejected · 0 candidates

  tic-142169368   rejected       sig 20.75  coherence, symmetry
  tic-166789074   rejected       sig 22.35  edge, symmetry
  tic-354671997   quiet
  tic-90952332    quiet
  tic-265590456   quiet
  (3 insignificant: 631837983, 33576608, 62347919 — sub-σ, baseline)

cumulative: 32 of 100 searched — 14 quiet · 13 insignificant · 5 rejected · 0 candidates
```

Both strong events look like the others in this sector: a step on a segment boundary, one caught by
coherence+symmetry and one by edge+symmetry. Instrument, not sky. Cumulative achieved completeness
over the 32 stays at best 0.6 · median 2.5 R⊕; 4 of 32 clean enough for an Earth, 10 of 32 for a
super-Earth, 22 of 32 for a sub-Neptune. Zero candidates across the first thirty-two dwarfs of
sector 105; 68 remain.

**Fifth batch: the next 8 dwarfs (40 of 100).** Fetched (0 failed) and searched:

```
+8 this batch:  2 quiet · 5 insignificant · 1 rejected · 0 candidates

  tic-137884175   rejected       sig 7.2   edge, symmetry
  tic-140122311   quiet
  tic-79564072    quiet
  (5 insignificant: 360914079, 229147927, 387266782, 161382691, 142874516 — sub-σ, edge/baseline)

cumulative: 40 of 100 searched — 16 quiet · 18 insignificant · 6 rejected · 0 candidates
```

Two-fifths of the new sector, and the result has not changed. The one significant event (sig 7.2,
weaker than the sector's stronger steps but with the same edge+symmetry signature) is an instrument
boundary, not a transit. As the search moves past the pool's smallest dwarfs, cumulative achieved
completeness gets worse: best 0.6 · median 3.1 R⊕ (was 2.5 over 32); 4 of 40 clean enough for an
Earth, 10 of 40 for a super-Earth, 25 of 40 for a sub-Neptune. Zero candidates across the first forty
dwarfs of sector 105; 60 remain.

**Sixth batch: the next 8 dwarfs (48 of 100).** Fetched (0 failed) and searched:

```
+8 this batch:  2 quiet · 5 insignificant · 1 rejected · 0 candidates

  tic-126873403   rejected       sig 26.69  edge, symmetry
  tic-382417565   quiet
  tic-197962368   quiet
  (5 insignificant: 142874517, 140072115, 165192539, 265592331, 140045538 — sub-σ, baseline;
   140045538 also tripped flare — the sector's first stellar-flare flag, on a sub-σ blip)

cumulative: 48 of 100 searched — 18 quiet · 23 insignificant · 7 rejected · 0 candidates
```

Nearly half the sector, and the pattern still holds: the one strong event (sig 26.69) is an
edge+symmetry step, an instrument effect. One smaller detail: a sub-σ blip failed the flare check,
the first sign of a stellar flare in sector 105. It was nowhere near the significance floor, so it
was already counted as noise before the flare check mattered. Cumulative achieved completeness over
the 48 stays at best 0.6 · median 3.2 R⊕; 4 of 48 clean enough for an Earth, 10 of 48 for a
super-Earth, 28 of 48 for a sub-Neptune. Zero candidates across the first forty-eight dwarfs of
sector 105; 52 remain.

**Seventh batch: the next 8 dwarfs (56 of 100).** Fetched (0 failed) and searched:

```
+8 this batch:  2 quiet · 2 insignificant · 4 rejected · 0 candidates  (the noisiest batch yet)

  tic-354134555   rejected   sig 27.69  edge, symmetry
  tic-369216808   rejected   sig 10.29  edge, coherence, flare, symmetry  ← all four gates
  tic-67644239    rejected   sig  9.25  symmetry
  tic-269589318   rejected   sig  6.17  edge
  tic-389348810   quiet
  tic-269380552   quiet
  (2 insignificant: 214568688, 201248851 — sub-σ, baseline)

cumulative: 56 of 100 searched — 20 quiet · 25 insignificant · 11 rejected · 0 candidates
```

Past the halfway point, and the busiest batch of the sector: four significant events, each an
instrument artifact caught by the shape gates. The notable one is TIC 369216808 (sig 10.29). It failed
**all four** checks at once (edge, coherence, flare, and symmetry), a very messy segment-boundary
event that a significance cut alone would have passed as a strong detection. This is exactly the case
the four gates are for. Cumulative achieved completeness over the 56 drops to best 0.6 · median 3.5 R⊕
as the search reaches larger dwarfs; 4 of 56 clean enough for an Earth, 10 of 56 for a super-Earth,
31 of 56 for a sub-Neptune. Zero candidates across the first fifty-six dwarfs of sector 105; 44 remain.

**Eighth batch: the next 8 dwarfs (64 of 100).** Fetched (1 target failed to download from MAST, a
common temporary error; the run moved on) and searched:

```
+8 this batch:  4 quiet · 1 insignificant · 3 rejected · 0 candidates

  tic-389198736   rejected   sig 19.99  edge, flare, symmetry
  tic-321068175   rejected   sig 19.41  edge, symmetry
  tic-60969335    rejected   sig  6.1   symmetry
  4 quiet: 91036194, 129478301, 278783528, 142958248
  (1 insignificant: 129712515 — sub-σ, symmetry+baseline)

cumulative: 64 of 100 searched — 24 quiet · 26 insignificant · 14 rejected · 0 candidates
```

Three more instrument steps rejected by the shape gates. TIC 389198736 (sig 19.99) failed edge,
flare, and symmetry together, the messiest of the batch. Nothing became a candidate. Cumulative
achieved completeness over the 64 keeps dropping slowly as the search reaches larger dwarfs:
best 0.6 · median 3.8 R⊕; 5 of 64 clean enough for an Earth, 12 of 64 for a super-Earth, 33 of 64 for
a sub-Neptune. Zero candidates across the first sixty-four dwarfs of sector 105; 36 remain.

**Ninth batch: the next 8 dwarfs (72 of 100).** Fetched (1 MAST download failed, temporary) and
searched:

```
+8 this batch:  4 quiet · 2 insignificant · 2 rejected · 0 candidates

  tic-159924384   rejected   sig 24.47  edge, symmetry
  tic-65434220    rejected   sig 26.15  edge, symmetry
  4 quiet: 235015452, 175517030, 101963752, 67668620
  (2 insignificant: 220511224, 122618114 — sub-σ, baseline)

cumulative: 72 of 100 searched — 28 quiet · 28 insignificant · 16 rejected · 0 candidates
```

Two more edge+symmetry steps, the most common instrument signature in this sector, both rejected.
Nearly three-quarters of the pool is done, and quiet and noise are now level at 28 each. That is a
reasonable picture of a small-dwarf field: half the searchable stars flat, half with only
sub-threshold wobble, and every strong event from the instrument. Cumulative achieved completeness
over the 72 stays at best 0.6 · median 3.8 R⊕; 5 of 72 clean enough for an Earth, 12 of 72 for a
super-Earth, 38 of 72 for a sub-Neptune. Zero candidates across the first seventy-two dwarfs of
sector 105; 28 remain.

**Tenth batch: the next 8 dwarfs (80 of 100).** Fetched (1 MAST download failed, temporary) and
searched:

```
+8 this batch:  3 quiet · 3 insignificant · 2 rejected · 0 candidates

  tic-316830752   rejected   sig 38.38  edge, symmetry
  tic-126658868   rejected   sig 37.73  edge, symmetry
  3 quiet: 88416685, 143361902, 183636776
  (3 insignificant: 219989144, 424797993, 206528973 — sub-σ, baseline)

cumulative: 80 of 100 searched — 31 quiet · 31 insignificant · 18 rejected · 0 candidates
```

Four-fifths of the pool. The two rejected events are the strongest of these later batches (sig 38.38
and 37.73), and both are the same edge+symmetry segment-boundary step; the stronger the artifact, the
more clearly the gates identify it. Quiet and noise are still level, at 31 each. Cumulative achieved
completeness over the 80 settles at best 0.6 · median 4.0 R⊕, right at the sub-Neptune line, which
is the realistic floor once a pool includes its larger dwarfs; 5 of 80 clean enough for an Earth,
13 of 80 for a super-Earth, 40 of 80 for a sub-Neptune. Zero candidates across the first eighty dwarfs
of sector 105; 20 remain.

**Eleventh batch: the next 8 dwarfs (88 of 100).** Fetched (1 MAST download failed because of a
corrupt s0104 cache file, now cleared; temporary) and searched:

```
+8 this batch:  3 quiet · 2 insignificant · 3 rejected · 0 candidates

  tic-235010655   rejected   sig 26.11  symmetry
  tic-197764453   rejected   sig 31.37  edge, symmetry
  tic-122670753   rejected   sig 29.21  edge, symmetry
  3 quiet: 44670257, 201234926, 211331165
  (2 insignificant: 48937598, 91036193 — sub-σ, baseline)

cumulative: 88 of 100 searched — 34 quiet · 33 insignificant · 21 rejected · 0 candidates
```

Eleven-twentieths done, and the last fifth begins. TIC 197764453 (sig 31.37) took eleven minutes to
search, the heaviest curve of the whole sector, and still turned out to be the same edge+symmetry
segment-boundary step. More CPU time does not change what the gates find. TIC 235010655 is less
common: rejected on symmetry alone, sig 26.11, a lopsided dip with clean edges, which is not the shape
of a real transit. Quiet and noise are almost level (34 and 33). Cumulative achieved completeness
over the 88 stays at best 0.6 · median 4.0 R⊕; 5 of 88 clean enough for an Earth, 14 of 88 for a
super-Earth, 43 of 88 for a sub-Neptune. Zero candidates across the first eighty-eight dwarfs of
sector 105; 12 remain.

**Twelfth batch: the next 8 dwarfs (96 of 100).** Fetched and searched:

```
+8 this batch:  4 quiet · 3 insignificant · 1 rejected · 0 candidates

  tic-129766568   rejected   sig 20.15  flare, baseline
  4 quiet: 278709638, 231012651, 126916590, 175491080
  (3 insignificant: 88478453, 166676586, 159836771 — sub-σ, baseline)

cumulative: 96 of 100 searched — 38 quiet · 36 insignificant · 22 rejected · 0 candidates
```

The quietest of the later batches, with only one significant event. That one (TIC 129766568, sig
20.15) is the less common flare+baseline pairing rather than the usual edge+symmetry: a stellar
brightening on a drifting baseline instead of a segment-boundary step, but still not a transit.
Quiet is ahead of noise for the first time in many batches, 38 to 36. Cumulative achieved
completeness over the 96 stays at best 0.6 · median 4.1 R⊕; 5 of 96 clean enough for an Earth, 14 of
96 for a super-Earth, 46 of 96 for a sub-Neptune. Zero candidates across the first ninety-six dwarfs
of sector 105; 4 remain, the last batch.

**Thirteenth batch: the final 4 dwarfs (100 of 100).** Fetched (TIC 219987192, whose cache had been
corrupt, downloaded cleanly after the old cache was cleared) and searched:

```
+4 this batch:  4 quiet · 0 insignificant · 0 rejected · 0 candidates

  4 quiet: 219987192, 220369034, 175532610, 79304698

cumulative: 100 of 100 searched — 42 quiet · 36 insignificant · 22 rejected · 0 candidates
```

The pool ends quietly: four flat curves, no events at all. **Sector 105 is now fully searched:
100 of 100 smallest-first dwarfs, zero candidates.** The final count is 42 quiet, 36 insignificant,
22 rejected. Quiet is the largest group, and every strong event is named by the gate that rejected it
(mostly edge and symmetry in this sector, with one flare+baseline near the end). None passed all five
shape gates with its significance intact. Achieved completeness over the full 100 settles at
best 0.6 · median 4.1 R⊕: 5 of 100 clean enough for an Earth, 14 of 100 for a super-Earth, 47 of 100
for a sub-Neptune, 65 of 100 for a Neptune. The result means exactly this much: across the hundred
smallest dwarfs of a new, un-picked-over part of the sky, there is no single-transit planet candidate
down to the size each curve was clean enough to show.

---

## Older sky: sector 103 (sub-11-21)

With 104 and 105 fully searched and sector 106 not yet released, the next real option was an *older*
sector already on MAST that nobody had searched for single transits, which repeated-transit pipelines
miss. The hunt scripts got a `--pool` flag (sub-11-21) so an older sector can be hunted from its own
file without touching the tracked frontier (sector 105, 100/100). Sector 103 was built into
`data/pool_s0103.json`: **13,000 SPOC targets, 12,663 not in the TOI catalog**, from which the 100
smallest-first dwarfs were kept, radius 0.160–1.066 R☉ (median 0.809), the smallest an R★ 0.160 M
dwarf. Four of the 100 already have a cached result (their TIC was searched in an earlier sector; it
is the same star, and we count it once), so the search starts at 4 of 100. More people have looked at
this part of the sky than at the frontier, but not for single transits; the same five measured gates
apply.

**First batch: the 8 smallest dwarfs (12 of 100).** Fetched (0 failed) and searched:

```
+8 this batch:  3 quiet · 4 insignificant · 1 rejected · 0 candidates

  tic-120459870   rejected   sig 32.23  symmetry
  3 quiet: 331681541, 352567256, 319867890
  (4 insignificant: 351808240, 466229760, 401571823, 456618376 — sub-σ, baseline/flare)

cumulative: 12 of 100 searched — 4 quiet · 6 insignificant · 2 rejected · 0 candidates
```

Sector 103 starts the same way sector 105 did. The one strong event, TIC 120459870 (sig 32.23), is
rejected by symmetry alone: a lopsided dip with clean edges, not the shape of a real transit. An older
sector does not mean an easier one. The four insignificant results are sub-σ wobble that never cleared
the significance check. Because this batch is the pool's *smallest* dwarfs, the achieved sensitivity
is at its best: over the 12 searched, best 0.7 · median 1.5 R⊕, with 4 of 12 clean enough for an
Earth and 9 of 12 for a super-Earth. Zero candidates across the first twelve dwarfs of sector 103;
88 remain.

**Second batch: the next 8 dwarfs (20 of 100).** Fetched (0 failed) and searched:

```
+8 this batch:  3 quiet · 5 insignificant · 0 rejected · 0 candidates

  3 quiet: 292292038, 201289286, 331754686
  (5 insignificant: 295316003, 469972882, 325220064, 469882306, 466265409 — sub-σ, baseline)

cumulative: 20 of 100 searched — 7 quiet · 11 insignificant · 2 rejected · 0 candidates
```

The quietest batch so far: no event cleared the significance check, so no shape gate ran at all.
Every result is either a flat curve or sub-σ baseline wobble. Three of the eight took more than ten
minutes each to search (long, densely sampled curves), and all came back empty. A fifth of the older
sector is done: quiet and noise at 7 and 11, and both rejections from the first batch. Cumulative
achieved completeness over the 20 stays at best 0.7 · median 1.5 R⊕: 6 of 20 clean enough for an
Earth, 15 of 20 for a super-Earth. Zero candidates across the first twenty dwarfs of sector 103;
80 remain.

**Third batch: the next 8 dwarfs (28 of 100).** Fetched (1 failed: TIC 382133224 timed out on MAST
after 600 s and was left for later) and searched:

```
+8 this batch:  2 quiet · 4 insignificant · 2 rejected · 0 candidates

  tic-381715567   rejected   sig 60.6   edge, symmetry
  tic-158532041   rejected   sig 14.28  edge, symmetry
  2 quiet: 316830745, 316914814
  (4 insignificant: 381285222, 214184419, 80427281, 364200072 — sub-σ, symmetry/baseline)

cumulative: 28 of 100 searched — 9 quiet · 15 insignificant · 4 rejected · 0 candidates
```

The strongest events so far in sector 103, and both fail the same way. TIC 381715567 (sig 60.6) and
TIC 158532041 (sig 14.28) each clear the significance check by a wide margin, then fail *edge and
symmetry together*: dips right at the edge of a data gap, with a lopsided profile. That combination
points to an instrumental step, not a planet crossing the star. A 60-σ event that no repeated-transit
pipeline recorded is exactly what a single-transit search turns up, and exactly what the five gates
are there to catch. Cumulative achieved completeness over the 28 stays at best 0.7 · median 1.8 R⊕:
6 of 28 clean enough for an Earth, 15 of 28 for a super-Earth. Zero candidates across the first
twenty-eight dwarfs of sector 103; 72 remain.

**Fourth batch: the next 8 dwarfs (36 of 100).** Fetched (0 failed, including TIC 382133224, which had
timed out in the last batch and came through on the retry) and searched:

```
+8 this batch:  6 quiet · 2 insignificant · 0 rejected · 0 candidates

  6 quiet: 382133224, 351249089, 141961356, 376672631, 129559129, 383633205
  (2 insignificant: 206556824, 293494767 — sub-σ, baseline)

cumulative: 36 of 100 searched — 15 quiet · 17 insignificant · 4 rejected · 0 candidates
```

The quietest batch of the sector: six flat curves and two sub-σ wobbles. No event reached the
significance check, so no shape gate ran. Across the third done so far, quiet and noise are about
even at 15–17. The retry that brought in TIC 382133224 is worth a note: a MAST timeout is a failed
fetch, not a verdict, and the star turned out quiet once we actually had its curve. Median achieved
sensitivity drops to 3.8 R⊕ as the pool moves from its smallest dwarfs to slightly larger, noisier
stars, but the best case holds at 0.7 R⊕, with 6 of 36 clean enough for an Earth. Zero candidates
across the first thirty-six dwarfs of sector 103; 64 remain.

**Fifth batch: the next 8 dwarfs (44 of 100).** Fetched (0 failed; TIC 148645247, whose connection
dropped in the last batch, came through on the retry) and searched:

```
+8 this batch:  3 quiet · 3 insignificant · 2 rejected · 0 candidates

  tic-344128619   rejected   sig 278.55  edge, coherence, symmetry
  tic-364102824   rejected   sig 8.57    edge, symmetry
  3 quiet: 148645247, 382197944, 307231874
  (3 insignificant: 301618084, 320529729, 1989087030 — sub-σ, baseline)

cumulative: 44 of 100 searched — 18 quiet · 20 insignificant · 6 rejected · 0 candidates
```

The strongest event of the whole sector-103 search fails *three* gates at once. TIC 344128619 has a
sig-278.55 dip, far beyond the significance check, and is rejected by edge, coherence, and symmetry
together: a saturated instrumental artifact at the edge of a data gap, incoherent across the transit
window and lopsided in profile. A planet crossing a star does not look like that, and three
independent checks agree. TIC 364102824 (sig 8.57) is a smaller version of the same thing, rejected
by edge and symmetry. Quiet and noise stay close (18–20) across the 44 searched, and all six
rejections are instrumental. Median sensitivity drops to 4.2 R⊕ as the pool reaches its mid-sized
dwarfs, while the best case stays at 0.7 R⊕. Zero candidates across the first forty-four dwarfs of
sector 103; 56 remain.

**Sixth batch: the next 8 dwarfs (52 of 100).** Fetched (0 failed) and searched:

```
+8 this batch:  4 quiet · 4 insignificant · 0 rejected · 0 candidates

  4 quiet: 206364011, 466307646, 363275408, 1131062268
  (4 insignificant: 183229433, 469907366, 311792986 — sub-σ, baseline;
                    387293667 sig 4.77 — the batch's loudest, still classed insignificant)

cumulative: 52 of 100 searched — 22 quiet · 24 insignificant · 6 rejected · 0 candidates
```

A quiet batch: four flat curves and four events that never clear the significance check, so no shape
gate gives a verdict. The strongest, TIC 387293667 at sig 4.77, sits just above the bare significance
floor but is still classed insignificant. It is a marginal wobble with the edge and symmetry marks of a
step at a data gap rather than a coherent transit, and it does not become a candidate. Quiet and noise
stay close (22–24) across the 52 searched, and all six rejections are still instrumental. Median
achieved sensitivity holds at 4.7 R⊕ as the pool works through its mid-sized dwarfs, and the best case
stays at 0.7 R⊕, with 6 of 52 clean enough for an Earth. Zero candidates across the first fifty-two
dwarfs of sector 103; 48 remain.

**Seventh batch: the next 8 dwarfs (60 of 100).** Fetched (0 failed) and searched:

```
+8 this batch:  2 quiet · 2 insignificant · 4 rejected · 0 candidates

  tic-160706790   rejected   sig 35.6   edge, symmetry
  tic-206584764   rejected   sig 25.86  edge, symmetry
  tic-349963792   rejected   sig 20.95  edge
  tic-1511323527  rejected   sig 10.29  edge, symmetry
  2 quiet: 1169133762, 365557152
  (2 insignificant: 173987979, 447243289 — sub-σ, baseline)

cumulative: 60 of 100 searched — 24 quiet · 26 insignificant · 10 rejected · 0 candidates
```

The busiest batch of the sector for the gates: four significant dips, each an instrumental step. The
strongest, TIC 160706790 (sig 35.6), and TIC 206584764 (sig 25.86) both fail edge and symmetry, the
usual pair for a step at the edge of a data gap with a lopsided profile. TIC 349963792 (sig 20.95) is
rejected by edge *alone*: the dip sits right against the gap, but its shape is symmetric enough to pass
the symmetry check, which shows each gate can fail an event on its own. TIC 1511323527 (sig 10.29) is a
smaller edge+symmetry case. Four strong events, four artifacts, zero survivors: significance is
necessary but never enough, and on real data that rule did its job. Median sensitivity drops to
5.4 R⊕ as the pool reaches its larger dwarfs, while the best case holds at 0.7 R⊕, with 6 of 60 clean
enough for an Earth. Zero candidates across the first sixty dwarfs of sector 103; 40 remain.

**Eighth batch: the next 8 dwarfs (68 of 100).** Fetched (0 failed) and searched:

```
+8 this batch:  1 quiet · 6 insignificant · 1 rejected · 0 candidates

  tic-222012610   rejected   sig 15.81  edge, symmetry
  1 quiet: 74741564
  (6 insignificant: 265368974, 465799362, 345173424, 383819890,
                    363138328, 118058766 — sub-σ, baseline/symmetry)

cumulative: 68 of 100 searched — 25 quiet · 32 insignificant · 11 rejected · 0 candidates
```

Almost all sub-σ noise this time: six insignificant wobbles, one flat curve, and one strong event.
That event, TIC 222012610 (sig 15.81), fails edge and symmetry, again a step at the edge of a data gap,
not a transit. Insignificant now outnumbers quiet 32 to 25 as the pool reaches its larger, noisier
dwarfs. On those stars a shallow real transit would be lost in the noise, but an instrumental step is
still strong enough to reach the gates, where it gets rejected. Median sensitivity holds at 5.4 R⊕,
best case 0.7 R⊕, 6 of 68 clean enough for an Earth. Zero candidates across the first sixty-eight
dwarfs of sector 103; 32 remain.

**Ninth batch: the next 8 dwarfs (76 of 100).** Fetched (0 failed) and searched:

```
+8 this batch:  6 quiet · 2 insignificant · 0 rejected · 0 candidates

  6 quiet: 343404433, 159369487, 211597070, 155896956, 266879343, 271326317
  (2 insignificant: 208116500, 206564564 — sub-σ, baseline)

cumulative: 76 of 100 searched — 31 quiet · 34 insignificant · 11 rejected · 0 candidates
```

The quietest batch of the sector: six flat curves and two sub-σ wobbles, with no event clearing the
significance check. After four artifacts in the seventh batch and one in the eighth, the ninth has no
strong events at all. The larger dwarfs the pool has reached are noisier, but this group simply has no
instrumental step big enough to reach the gates. Median sensitivity drops to 5.7 R⊕ as the pool moves
up, and the best case holds at 0.7 R⊕, with 6 of 76 clean enough for an Earth. Zero candidates across
the first seventy-six dwarfs of sector 103; 24 remain.

**Tenth batch: the next 8 dwarfs (84 of 100).** Fetched (0 failed) and searched. Four of the eight
first hit MAST connection-pool timeouts because a parallel fetch was using the same connections, so
they were searched again on their own and finished cleanly (a network failure, not a result). Final:

```
+8 this batch:  2 quiet · 5 insignificant · 1 rejected · 0 candidates

  tic-298639326   rejected   sig 43.92  edge, symmetry
  2 quiet: 301403623, 334041309
  (5 insignificant: 362172901, 421937394, 382643945, 234548762,
                    96152143 — sub-σ, baseline)

cumulative: 84 of 100 searched — 33 quiet · 39 insignificant · 12 rejected · 0 candidates
```

One strong event among eight: TIC 298639326 (sig 43.92), the deepest dip of the batch and another
step right at the edge of a data gap with a lopsided profile, rejected by edge and symmetry together.
The other seven are two flat curves and five sub-σ wobbles. The MAST timeouts on half the batch are
worth recording: running a fetch at the same time as a search used up the shared connection pool, so
four searches failed and had to be repeated without the parallel load. That tells us about MAST's
limits, not about the sky. Median sensitivity drops to 6.7 R⊕ as the pool reaches its largest dwarfs,
and the best case holds at 0.7 R⊕, with 6 of 84 clean enough for an Earth. Zero candidates across the
first eighty-four dwarfs of sector 103; 16 remain.

**Eleventh batch: the next 8 dwarfs (92 of 100).** Fetched (0 failed) and searched:

```
+8 this batch:  1 quiet · 5 insignificant · 2 rejected · 0 candidates

  tic-8418378     rejected   sig 9.59   edge, symmetry
  tic-376075280   rejected   sig 9.32   edge, symmetry
  1 quiet: 174188955
  (5 insignificant: 291359245, 616117470, 386943436, 451463754,
                    233981889 — sub-σ, baseline/symmetry)

cumulative: 92 of 100 searched — 34 quiet · 44 insignificant · 14 rejected · 0 candidates
```

Two strong events, two artifacts: TIC 8418378 (sig 9.59) and TIC 376075280 (sig 9.32), each a step
at the edge of a data gap with a lopsided profile, failing edge and symmetry together, the same pair
as before. The other six are one flat curve and five sub-σ wobbles. Across the sector's largest dwarfs
the pattern does not change: no shallow real transit rises above the noise, and only the occasional
instrumental step is strong enough to reach the gates and be rejected. Median sensitivity drops to
6.9 R⊕, while the best case holds at 0.7 R⊕, with 6 of 92 clean enough for an Earth. Zero candidates
across the first ninety-two dwarfs of sector 103; 8 remain.

**Twelfth batch: the final 8 dwarfs (100 of 100, sector 103 complete).** Fetched (0 failed) and searched:

```
+8 this batch:  4 quiet · 3 insignificant · 1 rejected · 0 candidates

  tic-362747897   rejected   sig 64.96  edge, symmetry
  4 quiet: 234501204, 154771592, 149022598, 460191832
  (3 insignificant: 327709211, 120067248, 394086820 — sub-σ, baseline)

FINAL (sector 103): 100 of 100 searched — 38 quiet · 47 insignificant · 15 rejected · 0 candidates
```

Sector 103 is fully searched. The last batch's one strong event, TIC 362747897 (sig 64.96), is the
deepest dip in the sector, and like every other strong event in these hundred stars it is an
instrumental step right at the edge of a data gap, rejected by edge and symmetry together. None of the
sector's fifteen significant events passed the five gates. The final achieved completeness shows what
that zero covers: best 0.7 R⊕, **median 6.6 R⊕**, only 6 of 100 curves clean enough to show an Earth,
18 clean enough for a super-Earth. The null is real but narrow. This search rules out the large single
transits its curves could see, not the small ones they could not. Three sectors are now complete
(104 · 105 · 103), ~300 dwarfs, zero candidates, and it is clear that the limit is sensitivity, not the
choice of sky. That is what we work on next (see `docs/vision/finding-our-own-planet.md` §9).

---

## Path A: raising sensitivity, one setting at a time

The three searched sectors (104·105·103, ~300 dwarfs, zero candidates) showed that the limit is
sensitivity, not the choice of sky. A median completeness of 4–7 R⊕ only sees large single transits,
while the real gap in automated searches is a single transit from a *small* planet. So the work moves
from searching more stars to getting more out of the quietest ones, toward Earth size (vision §9),
measuring one setting at a time to see what actually lowers each star's floor.

**Setting 1: flux choice (SAP vs PDCSAP), 2026-09-05.** We had always used SPOC's PDCSAP flux, which
the pipeline has already detrended with co-trending basis vectors. The concern went straight at our own
premise: PDCSAP's CBV fit is tuned for short *repeating* transits and might over-subtract the long,
single dip of a monotransit. If so, we would be searching flux that the pipeline had already altered in
exactly the place we were looking. The raw SAP aperture flux, cleaned by our own detrend instead, might
reach deeper. So we measured it: both flux columns of the same FITS through the same pipeline, on path
A's 11 Earth-size targets:

```
flux lever (11 Earth-size targets):  SAP better 0 · PDCSAP better 11 · median Δ -1.09 R⊕

  best case  TIC 42071226   PDCSAP 0.60 R⊕  vs  SAP 1.45 R⊕
  worst case TIC 314017913  PDCSAP 1.20 R⊕  vs  SAP 4.26 R⊕
```

The measurement went the other way. On all 11, PDCSAP reaches a smaller planet, by 1.09 R⊕ at the
median. Switching to SAP would have cost most of these stars their Earth-size reach. The systematics
left in the SAP flux raise the noise floor faster than our Savitzky-Golay detrend can remove them, and
that loss outweighs any long signal SAP keeps. So the result of the first setting is *no change*: keep
PDCSAP. The concern was reasonable, we tested it on real data, and the data settled it, the same way
real data corrected our own write-up in sub-11-15/16. Here the floor is the measure. Whether PDCSAP's
CBVs ever erase a genuine long transit is a signal-recovery question, left for an injection-recovery
test later. Next setting: the detrend window.

**Setting 2: detrend window (SG window vs the floor), 2026-09-06.** Setting 1 kept PDCSAP. Setting 2
asks whether the 30-day Savitzky-Golay window gives the lowest *noise* floor. sub-10-3 chose 30 days to
preserve transit depth, but the floor is a separate question: too short a window removes signal, too
long a window leaves red noise. We tried 10/20/30/50 days on the same 11 Earth-size targets, with the
same pipeline after it:

```
detrend window (11 Earth-size targets):  best-window tally 10d:5 · 20d:4 · 30d:2
                                         median gain over 30d = +0.000 R⊕ (largest +0.03)
```

The window barely changes the floor. A shorter window comes out ahead on 5 of 11, but by 0.01–0.03 R⊕,
which is measurement noise, and sub-10-3 already showed it costs real transit depth, so there is
nothing to gain. The 20/30/50-day columns are nearly identical, and each is already longer than the
~24-day sector. The reason tells us something: these stars are the best targets *because* their
systematics are small, so there is little red noise for any window to add or remove. Setting 2 has no
effect, and that points somewhere. The floor here is set by the per-point scatter within a single
sector, and no window changes that. The one thing that can is a longer baseline: the same star across
several sectors, stitched together. Two settings measured, and both say "keep what we have." The search
for sensitivity now moves from *cleaning* one sector's curve to *lengthening* it. That is setting 3,
and the first question is whether these targets even have a second sector to stitch.

**Setting 3: multi-sector stitching (check), 2026-09-06.** This one was already answered. A cache-only
check (`inspect_target_sectors.py`) read the number of sectors behind each target's floor:

```
sector coverage (11 Earth-size targets):  multi-sector 11 · single-sector 0
                                          median sectors 6 · median baseline 2551 d
```

All 11 are already multi-sector (3–9 sectors, baselines years long), and `_download_stitched_lc`
already does `download_all().stitch()`. So the floors we measured were *already* computed on the
stitched, multi-sector curve. Setting 3 was already in use. There is nothing to gain here; the
baseline is already as long as the mission has made it.

**Setting 4: binning (per-point scatter vs the floor), 2026-09-07.** The first three settings pointed
back to the per-point scatter itself. The simple argument for binning is the strongest of the four:
bin N adjacent cadences and white noise averages down by √N, so a 30-minute bin (~15 of the 2-min
cadences) should cut the scatter to a quarter. We tried 0/5/10/20/30 min on the same 11 targets, with
the same pipeline after it:

```
binning (11 Earth-size targets):  best-bin tally 0m:5 · 5m:1 · 30m:5
                                  median gain over unbinned = +0.001 R⊕ (largest +0.04, scattered both ways)
```

The floor does not move. A bin comes out ahead on 6 of 11, but by +0.01–0.04 R⊕, and the other 5
get *worse* with binning. A real √N gain would show up on every star as the bin gets wider; instead the
result goes up and down, which is what measurement noise looks like. The reason is the same one behind
`significance_red`: the floor is not the raw per-point scatter but the scatter of matched-filter
*depths*, each already integrated over the 0.4-day transit window. That integration has already reduced
the white noise before binning sees it; what remains is red noise, which binning cannot average away.
Binning the raw points first does the same work twice, and it has a cost: a synthetic 2-hour dip
already loses 8% of its depth at a 30-min bin.

Four settings measured (flux, detrend window, multi-sector stitching, binning), and none had an
effect. That is not four failures. It shows where the limit is: on these already-quiet, already-stitched
dwarfs the depth floor is what it is, and no setting in the pipeline lowers it. The search for
sensitivity stops here, where the vision said it might (§9-1). What matters now is not a *lower* floor
but the *current* floor stated plainly, and *more* stars that already reach it. That is decision D
(shipped this session as the Earth-size dossier) and target widening, not another setting.

## Widening: more quiet dwarfs, and can we predict which ones? (2026-09-08)

With sensitivity as good as it will get, path A turns to widening: more stars that already reach Earth
size. Fetching is the slow step, and only ~6% of dwarfs are quiet enough, so the first question is
whether catalog values can predict which unsearched star will reach Earth size. `predict_earth_reach.py`
fits the floor against brightness using the stars we have already searched, and reports its own
accuracy on a held-out half:

```
fit: log(floor) = -9.58 + 0.366·Tmag   (n=179, in-sample R^2 = 0.172)
held-out Earth-size skill: precision 1.00 · recall 0.25 · median |err| 2.02 R⊕
```

Brightness is a weak, one-sided predictor. When it flags a star as Earth-size it is right
(precision 1.00), but it misses three quarters of them (recall 0.25), because a low floor comes from
how quiet a star is (red noise, variability), and no catalog value shows that. It can suggest *where to
look first*; it cannot give a verdict.

Then the first new sector: a 100-dwarf TESS **sector-102** pool, and a first batch of 8 fetched and searched.

```
sector 102 (10 searched of 100):  3 quiet · 5 insignificant · 2 rejected · 0 candidates
reaches Earth size:               1 of 10 — TIC 107548305, measured 0.87 R⊕ (floor 0.0020)
rejected:                          TIC 238831201 sig 9.12 (symmetry) · TIC 1508739556 sig 16.24 (edge+symmetry)
```

No candidate: the two significant dips were instrument artifacts caught by the shape gates, with the
same signature as before. But widening worked: one new Earth-size-sensitive target joins the dossier,
and that star teaches something. TIC 107548305 was the predictor's top pick, yet the prediction was
1.60 R⊕, *not* Earth-size. Its measured floor puts it at 0.87 R⊕, which is Earth-size. The quiet dwarf
did better than predicted, which is the recall<1 failure showing up in real data: trust a positive
prediction, but never treat a non-positive one as a rejection. So widening searches the top predicted
targets rather than trusting the label, and here that turned a "predicted miss" into a real Earth-size
star.

**Second batch, and a predictor with nothing to offer (2026-09-11, sub-11-28, #76).** Refit on 188
searched stars, the predictor (`log(floor) = -9.56 + 0.363·Tmag`, R² 0.170) predicts **zero**
Earth-size stars among sector 102's 90 unsearched, and its held-out recall has dropped to 0.20. With no
positive prediction to act on, its ranking of the rest is not useful: its top picks were bright
Tmag ~6.4 stars at R★ ~1.1, predicted ~3.3 R⊕. So this batch followed the fetch plan's own
smallest-first order. 8 fetched (0 failed) and searched:

```
+8 this batch:  6 quiet · 2 insignificant · 0 rejected · 0 candidates

  quiet:          124768372 (2.35 R⊕) · 352477838 (4.15) · 306982952 (4.40)
                  1313913563 (8.03) · 159996002 (14.20) · 243181433 (14.83)
  insignificant:  124528023 sig -0.01 (4.21 R⊕) · 30374981 sig 0.07 (15.84 R⊕) — both baseline, sub-σ

cumulative (tally_hunt.py --pool): 18 of 100 — 9 quiet · 7 insignificant · 2 rejected · 0 candidates
```

No event came near the floor. The useful part is in the right-hand column. The plan has moved past the
pool's smallest dwarfs (this batch is all R★ 0.59–0.65), and none reached Earth size; the best was
2.35 R⊕. Worse, four of the six "quiet" curves had measured floors of 1.4–5.4%, too noisy to show
anything under 8–16 R⊕. For those four, *quiet* rules out Neptunes and Saturns and says nothing about
smaller planets. Achieved completeness over the 18: best 0.9 · median 4.3 R⊕, 1 of 18 Earth-clean. The
three-pool Earth-size-sensitive set stays at **12 of 214**; this batch added none. Widening pays off at
the small end of a pool, and sector 102's small end is mostly used up.

**The last batches before v1.0 (2026-09-27, sub-12-1 #78 · sub-12-2 #79).** One more batch in sector 102
and the first in sector 106. Sector 106 was frozen to `pool_s0106.json` before the refresh Action could
replace it, which is how 104 and 105 had been lost (both restored from git history today). Each batch
fetched 8, with 1 MAST failure left unfetched.

```
sector 102, +8:  3 quiet · 4 insignificant · 1 rejected · 0 candidates    cumulative 26 of 100
                 rejected: TIC 1310863561 sig 23.26 (edge+symmetry)
sector 106, +8:  4 quiet · 3 insignificant · 1 rejected · 0 candidates    cumulative 12 of 100
                 rejected: TIC 65516102  sig 85.31 (edge+symmetry) — second-largest event of the hunt
```

Final state of the hunt, across every sector pool, deduplicated by TIC and computed from the caches:
**328 stars searched · 55 significant single events, all rejected · 0 candidates · 22 stars reached
Earth size · median sensitivity 4.7 R⊕.** Expected yield from occurrence × geometry × observed time ×
these floors: **0.42 detections, P(zero) = 66%** (`scripts/expected_yield.py`). Both searches stop here
for v1.0 and continue in maintenance mode. Record: `docs/report/final-report.md`.

## Where every sweep stopped (2026-12-20, v1.1)

The hunt is paused here. Nothing is being searched, and the scheduled pool refresh is off
(`.github/workflows/frontier-refresh.yml` now runs only by hand). Each count below was recomputed from
the caches with `tally_hunt.py --pool`, not copied from earlier entries.

```
sector 102  pool_s0102.json            26 of 100   12 quiet · 11 insignificant · 3 rejected · 0 candidates
sector 106  pool_s0106.json            12 of 100    5 quiet ·  4 insignificant · 3 rejected · 0 candidates
sector 107  pool_s0107.json             3 of 100    1 quiet ·  2 insignificant · 0 rejected · 0 candidates
sector 109  frontier_seeds_tess.json    0 of 100   not started
(sectors 103, 104 and 105 are complete, 100 of 100 each)
```

Sector 107 was frozen to its own file on 2026-10-17, but no batch was ever run on it. Its three
searched stars are stars already searched in the sector 102–106 pools; the mono cache is keyed by TIC,
so a star searched once counts in every pool that lists it. The deduplicated total is therefore
unchanged: **328 stars searched, 0 candidates**, the same as the final report. Sector 108 has no pool
file. The refresh Action went from 107 straight to 109.

To pick any of this up again, follow `docs/maintenance.md` §2: freeze the sector's pool to its own
file, then fetch, search and tally in batches of eight.
