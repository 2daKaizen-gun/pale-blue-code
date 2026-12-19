# TESS 작은 왜성 328개의 단일 트랜짓 탐색: 남은 후보 0개

**Pale Blue Code 최종 보고서 (Phase 12, v1.0)**
권이건 · 2026-09-27

---

## Abstract (English)

Automated transit searches fold a light curve at trial periods and need a dip to repeat, so a
long-period planet that transits once in a ~27-day TESS sector (a *monotransit*) is left behind.
We built an independent single-transit search and pointed it at the smallest planet-size dwarfs
that are **absent from the TOI catalog**, in TESS sectors 102–106. Each event must clear a
single-event significance floor of 5.0 σ, then five discriminators (segment edge, coherence,
flare, ingress/egress symmetry, baseline step). The significance floor and the baseline cut were
set by measurement on real TESS curves; the other cuts were set from what each artifact looks
like, and their cost to real transits was measured by injection–recovery. Across **328 unique stars** we found
**55 significant single events; every one was rejected as instrumental, and zero candidates
survived.** The null is stated with each star's *measured* sensitivity: 22 stars reached
Earth size (≤ 1.25 R⊕), the median star reached 4.7 R⊕. An expected-yield estimate from
M-dwarf occurrence rates, transit geometry, observed time and those measured floors predicts
**0.42 detections (P(zero) = 66%)**, so zero was the most likely outcome before we began.
Without a telescope we cannot confirm a planet; the most a single transit can become here is a
candidate. The search tool is still maintained.

---

## 1. 질문

반복 트랜짓을 접어서 찾는 자동 파이프라인(BLS, TESS SPOC)은 딥이 최소 두 번 찍혀야 행성을
찾는다. 그래서 주기가 긴 행성이 27일짜리 섹터에 **한 번만** 지나가면 놓친다. 이렇게 한 번만 찍힌
통과가 단일 트랜짓이다.

> 공개 데이터와 둘의 힘만으로, 자동 탐색이 놓친 진짜 행성을 찾을 수 있는가?

## 2. 방법

파이프라인은 `backend/services/monotransit.py` 하나에 있다. 유의성 문턱과 baseline 기준은 실제 곡선에서
잡음과 진짜 트랜짓을 재서 그 사이로 정했다. 나머지 판별자의 기준은 각 인공물의 모양을 보고 정했고,
이 기준들 때문에 진짜 트랜짓을 얼마나 놓치는지는 주입-회수 실험으로 쟀다 (sub-11-4).

| 단계 | 무엇을 묻나 | 임계 | 어떻게 정했나 |
|---|---|---|---|
| 정합필터 | 곡선 어디에 트랜짓 모양의 딥이 있나 | 지속 0.1·0.2·0.4·0.8일 | 박스 템플릿, 3점 미만은 스파이크 |
| 유의성 전제조건 | 그 딥이 잡음보다 큰가 | **5.0 σ** | 실제 TESS 곡선 300 epoch: 잡음 최대 2.86, 회수 가능한 가장 얕은 트랜짓(0.4%) 6.52. 그 사이의 값 (sub-11-2) |
| edge | 관측 구간 경계(다운링크·섹터 끝)에 붙어 있나 | 경계에서 1× 지속시간 이내면 기각 | 계기 회복 인공물 실측 (sub-11-14~16) |
| coherence | 딥이 한 점에 몰려 있나 | 최심 1점이 60% 초과면 기각 | 한 점짜리 계기 튐을 거르려고 정한 값 |
| flare | 딥보다 큰 양의 튐이 붙어 있나 (플레어 뒤 기저) | 깊이 이상 & 5σ 초과 | 플레어 뒤 기저를 거르려고 정한 값 |
| symmetry | 진입·이탈이 대칭인가 | 비대칭 > 0.5면 기각 | 램프형 인공물 (sub-11-17) |
| baseline | 양옆 기저선이 같은 높이인가 | 차이가 깊이의 1.0배 초과면 기각 | 주입 트랜짓 ≤0.32 vs 실제 램프 4.67 (sub-11-18) |

**감도(depth floor)** 는 별마다 따로 잰다: 그 곡선에서 유의성 5.0을 겨우 넘길 가장 얕은 0.4일
트랜짓의 깊이. 행성 크기로는 `R_p = √floor · R★`. 이것이 "여기에 없다"를 말할 수 있는 한계다.

더 작은 행성까지 보려고 네 가지를 바꿔 가며 쟀지만 **모두 효과가 없었다.** flux 선택(표적 11개 모두
PDCSAP가 SAP보다 나음), detrend 창(+0.000 R⊕), 다중섹터 스티칭(이미 켜져 있었음), binning(+0.001 R⊕)이다.
이 데이터로는 감도를 더 높일 방법을 찾지 못했다 (sub-11-22~25).

## 3. 데이터

- 표적: 각 섹터의 SPOC 2분 광도곡선이 있는 별 중 **TOI 카탈로그에 없는** 별을, 행성 크기
  검출이 가능한 **작은 별부터** 100개씩 (`select_for_hunt`). 반지름 약 0.15–1.07 R☉.
  "TOI에 없다"의 기준은 저장소의 `backend/data/toi_catalog.csv`이고, **2026-07-18 스냅샷**이다.
  2026-10-17에 NASA Exoplanet Archive의 현재 TOI 목록(스냅샷 이후 새 TOI 73개 포함)과 다시
  대조했고, 다섯 풀의 별 500개 중 그 사이 TOI가 된 별은 **0개**였다.
- 광도곡선: MAST(lightkurve), PDCSAP, 별의 모든 SPOC 섹터를 이어붙임 (지구크기 표적들 기준 중앙값
  6섹터, 기저선 ~2,500일, sub-11-24).
- 섹터 풀은 전부 저장소에 고정돼 있다: `backend/data/pool_s0102.json` ~ `pool_s0106.json`.
  (104·105는 추적 파일이 새 섹터로 바뀌면서 사라졌던 것을 git 이력에서 복원했다. 그 전까지는 누적
  수치에 104의 100개가 빠져 있었다.)

## 4. 결과

| 섹터 | 검색 | 조용 | 유의성 미달 | 기각 | 후보 | 지구 크기 도달 | 감도 중앙값 |
|:---:|---:|---:|---:|---:|---:|---:|---:|
| 104 | 100 / 100 | 42 | 45 | 13 | 0 | 6 | 4.7 R⊕ |
| 105 | 100 / 100 | 42 | 36 | 22 | 0 | 5 | 4.1 R⊕ |
| 103 | 100 / 100 | 38 | 47 | 15 | 0 | 6 | 6.6 R⊕ |
| 102 | 26 / 100 | 12 | 11 | 3 | 0 | 1 | 4.5 R⊕ |
| 106 | 12 / 100 | 5 | 4 | 3 | 0 | 5 | 1.4 R⊕ |
| **합계 (중복 제외)** | **328** | 137 | 138 | 53 | **0** | **22** | 4.7 R⊕ |

표의 숫자는 **별**의 수다. 별마다 가장 유의한 이벤트로 판정했고, 유의 이벤트 55개는 기각된 별 53개에서 나왔다. 여러 섹터 풀에 겹치는 별(같은 TIC)은 합계에 한 번만 넣었다. 섹터 102·106은 완주하지 않았다 (§7).

- **유의한 단일 이벤트 55개, 전부 기각.** 관문별(한 이벤트가 여럿에 걸릴 수 있음):
  edge 44 · symmetry 48 · coherence 6 · flare 3 · baseline 2. 가장 흔한 조합은 **edge+symmetry**(34건)로, 구간 경계에서 생기는 계기 인공물의 전형적인 모습이다.
- 가장 큰 이벤트는 sig 278.5(TIC 344128619, coherence·edge·symmetry), 그다음 85.3(TIC 65516102,
  섹터 106 첫 배치) · 65.0 · 62.0 · 60.6이다. 신호가 크다고 진짜 행성인 것은 아니었다.
- 탐색에서 처음 나온 `candidate`(TIC 326691903, sig 10.86)는 raw 곡선을 직접 확인해 기각했다. 구간
  시작부에서 밝기가 회복되는 램프의 끝부분이었다. 이런 신호를 거르려고 다섯 번째 판별자 baseline을
  추가했다 (sub-11-18).
- **살아남은 후보: 0.**

## 5. 감도: 이 결과로 배제할 수 있는 것

| 이 크기 이하 행성을 볼 수 있었던 별 | 수 | 비율 |
|---|---:|---:|
| 지구 (≤1.25 R⊕) | 22 | 7% |
| 슈퍼지구 (≤2 R⊕) | 53 | 16% |
| 준해왕성 (≤4 R⊕) | 133 | 41% |
| 해왕성 (≤6 R⊕) | 185 | 56% |
| 토성 (≤11.2 R⊕) | 258 | 79% |
| 목성 2배 (≤22.4 R⊕) | 308 | 94% |

가장 예리한 곡선 0.58 R⊕ · 중앙값 4.7 R⊕ · 가장 거친 곡선 44.0 R⊕ (별 328개, 실측 floor 기준).

지구 크기(≤ 1.25 R⊕)까지 볼 수 있었던 별은 **22개**뿐이고, 그 목록과 판정은
`python scripts/earth_size_dossier.py --pool backend/data/pool_s01*.json`이 재현한다. 가장 예리한
곡선은 TIC 42071226(R★ 0.169, 0.58 R⊕)이었다. 이 결과는 이 별들에 행성이 없다는 뜻이 아니다.
**관측하는 동안 별 앞을 지나간 단일 트랜짓 행성 가운데, 각 곡선이 볼 수 있었던 크기 이상의 것은
없었다**는 뜻이다.

## 6. 기대 수율: 0은 예상된 결과였나

`scripts/expected_yield.py`가 별마다 다음을 적분한다: 행성 발생률 × 통과 확률(R★/a) × 관측 시간
안에 통과가 떨어질 확률(min(1, T_obs/P)), 단 그 별의 **실측 floor가 볼 수 있는 크기 범위만**.
주기 27–500일. 가정과 출처(Dressing & Charbonneau 2015 등)는 스크립트에 적혀 있다.

```
검색한 별 (실측 floor 있음)   : 328
기대 검출 수                 : 0.42
아무것도 못 찾을 확률 P(0)   : 66%
  행성이 절반만 흔하면       : 기대 0.21, P(0) 81%
  행성이 두 배 흔하면        : 기대 0.83, P(0) 43%
```

**아무것도 찾지 못할 확률이 가장 높았다.** 행성이 가정보다 두 배 흔해도 결론은 같다. 기대 수가 작은
것은 행성 존재 × 정렬(~1%) × 27일 창 × 감도를 모두 곱하기 때문이다. 이 규모에서 한 번의 발견을
기대하려면 별이 몇 배는 더 필요하거나, 지구 크기까지 볼 수 있는 별이 훨씬 많아야 한다.

이 추정은 측정이 아니다. 긴 주기 발생률은 잘 모르고, 검출을 floor에서 계단으로 본 것은 약간
낙관적이다. 그래서 행성이 절반만 흔할 때와 두 배 흔할 때의 값도 함께 적었다.

## 7. 한계

- **확정 불가.** 망원경도 시선속도 관측도 없다. 단일 트랜짓이 이 파이프라인에서 될 수 있는 최고는
  "후보"이고, 확정하려면 ExoFOP-TESS / TFOP 후속 관측이 필요하다.
- **주기 미상.** 단일 트랜짓으로는 주기를 알 수 없다. 모양에서 하한만 구할 수 있다 (sub-11-8).
- **섹터 102·106 미완주.** 섹터 102는 26/100, 섹터 106은 12/100까지 살펴보고 v1.0을 마무리했다. 남은 별은 유지 모드에서 같은 명령으로 이어서 볼 수 있다 (`docs/maintenance.md`). 멈춘 이유는 시간뿐이며, 남은 별에서 후보가 나올 기대값은 위 계산과 같은 규모로 작다.
- 판별자는 인공물을 잘 걸렀지만, 같은 관문이 진짜 트랜짓을 놓칠 확률은 주입-회수로 일부만
  쟀다 (sub-11-4). 감도보다 큰 행성이라도 모두 찾았다고 보장하지는 못한다.

## 8. 앞으로

표적 풀을 최신 TESS 섹터로 바꾸는 GitHub Actions는 v1.1(2026-12-20)부터 손으로만 돌린다. 새 섹터는
명령 몇 줄로 살펴볼 수 있고, 절차는 [`docs/maintenance.md`](../maintenance.md)에 있다. 유의성 문턱과 다섯
판별자를 모두 통과한 이벤트가 나오면 raw 곡선을 사람이 직접 확인하고, 지구 크기 dossier에 올린다.
ExoFOP-TESS에 커뮤니티 후보로 올리려면 먼저 학술지에 실려야 하고, 주기를 모르는 단일 트랜짓은 TOI 검토
대상이 아니다(maintenance §3).

---

### 재현

```bash
# backend/cache 가 있는 체크아웃에서
python scripts/tally_hunt.py        --pool backend/data/pool_s0104.json    # 섹터별 판정
python scripts/completeness_hunt.py --pool backend/data/pool_s0104.json    # 섹터별 감도
python scripts/earth_size_dossier.py --pool backend/data/pool_s01*.json    # 지구크기 도달 별
python scripts/expected_yield.py     --pool backend/data/pool_s01*.json    # 기대 수율
```

광도곡선 캐시(`backend/cache`, ~1 GB)는 저장소에 없다. `scripts/fetch_plausible.py --pool …`가
MAST에서 다시 받는다.

캐시와 이 보고서의 숫자는 개발 PC의 로컬 환경(Python 3.14, numpy 2.4, pandas 3.0, astropy 8.0,
lightkurve 2.4.2)에서 만들었다. `backend/requirements.txt`가 고정한 스택(Python 3.12, pandas 2.2)과는
다르며, 고정 스택에서는 CI가 코드 테스트만 확인한다. 탐색 자체를 고정 스택에서 다시 돌려 보지는 않았다. 다시 받은 곡선과 다른 라이브러리 버전에서는 유의성 값이 소수점 아래에서 달라질 수 있다.

### 기록

- 관측 원장: [`docs/observations/instrument-log.md`](../observations/instrument-log.md)
- 방향과 천장: [`docs/vision/finding-our-own-planet.md`](../vision/finding-our-own-planet.md)
