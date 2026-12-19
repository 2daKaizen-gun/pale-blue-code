# 구조와 기술 스택

> 2026-09-27(v1.0)에 README에서 이 문서로 옮겼다.

## 기술 스택

### Frontend
| 카테고리 | 기술 |
|---|---|
| Framework | React 19, TypeScript 6 |
| Build Tool | Vite |
| 2D 시각화 | D3.js |
| 3D 시각화 | Three.js, React Three Fiber |
| 셰이더 | GLSL (Phase 4) |
| 상태 관리 | Zustand |
| 스타일링 | TailwindCSS |

### Backend (Phase 5부터)
| 카테고리 | 기술 |
|---|---|
| Framework | FastAPI 0.115 (CI와 배포는 Python 3.12로 고정, 개발 PC는 3.14) |
| 과학 계산 | NumPy, SciPy, Astropy |
| 천문학 라이브러리 | Lightkurve, AstroQuery |
| 데이터 처리 | Pandas |

### Infra
| 카테고리 | 기술 |
|---|---|
| Frontend 배포 | Vercel |
| Backend 배포 | Railway (데모할 때만 켠다. 평소에는 로컬에서 실행) |
| CI | GitHub Actions: pytest, eslint, vitest, build, 프론티어 풀 갱신 (v1.1부터 수동 실행) |
| 버전 관리 | GitHub |


## 프로젝트 구조

```
pale-blue-code/
├── README.md
├── LICENSE                          AGPL-3.0
│
├── .github/workflows/
│   ├── ci.yml                       push와 PR마다 pytest, eslint, build, vitest
│   └── frontier-refresh.yml         프론티어 풀 갱신 (Phase 10, v1.1부터 수동 실행)
│
├── scripts/                         오프라인 도구. 사이트와 서버는 여기서 커밋한 결과만 읽는다
│   ├── download_koi_catalog.py      KOI 스냅샷 내려받기
│   ├── build_frontier_seeds.py      KOI에 없는 Kepler 별 목록 (MAST에 묶어서 질의)
│   ├── build_frontier_seeds_tess.py TOI에 없는 TESS 별 목록 (최신 섹터를 자동으로 찾음)
│   ├── find_single_sector_targets.py 한 섹터만 관측된 미기록 TESS 별 찾기 (보정용)
│   ├── measure_detrend_window.py    디트렌드 창 길이별로 트랜짓 깊이가 얼마나 남는지 측정 (주입-회수)
│   ├── calibrate_min_transits.py    _N_MIN_TRANSITS를 측정으로 정함 (행성과 쌍성 신호를 넣어 봄)
│   ├── measure_detection_significance.py  검출 유의성 지표 측정 (SDE, 트랜짓 S/N, Phase 11)
│   ├── measure_monotransit_false_alarm.py 단일 트랜짓 오경보율 측정 (Phase 11)
│   ├── measure_monotransit_completeness.py 단일 트랜짓 완전성 (주입-회수, Phase 11)
│   ├── measure_monotransit_significance.py 단일 트랜짓 유의성 기준값 측정 (Phase 11)
│   ├── measure_baseline_step.py     baseline 검사의 기준값 측정: 램프와 트랜짓의 차이 (sub-11-18)
│   ├── fetch_plausible.py           유력한 왜성의 광도곡선을 MAST에서 내려받음 (Phase 11)
│   ├── search_pending.py            내려받았지만 아직 검색하지 않은 왜성 검색 (내려받기와 집계 사이 단계)
│   ├── tally_hunt.py                캐시를 읽어 지금까지의 사냥 결과를 다시 집계 (Phase 11)
│   ├── completeness_hunt.py         측정한 잡음 바닥으로 실제 감도 보고. 후보 0이 어디까지 의미 있는지 보여 줌 (sub-11-19)
│   ├── rank_by_sensitivity.py       측정한 잡음 바닥 순으로 별 정렬. 지구 크기까지 볼 수 있는 별 찾기 (path A)
│   ├── measure_flux_choice.py       감도 실험 1: SAP와 PDCSAP 비교 (sub-11-23, 효과 없음)
│   ├── measure_detrend_floor.py     감도 실험 2: detrend 창과 잡음 바닥 (sub-11-24, 효과 없음)
│   ├── inspect_target_sectors.py    감도 실험 3 사전 조사: 표적별 섹터와 관측 기간 (sub-11-24)
│   ├── measure_binning_floor.py     감도 실험 4: binning과 잡음 바닥 (sub-11-25, 효과 없음)
│   ├── earth_size_dossier.py        지구 크기까지 볼 수 있는 표적, 잡음 바닥, 후속 확인 방법 정리 (결정 D)
│   ├── predict_earth_reach.py       검색 전인 별이 지구 크기까지 볼 수 있을지 예측. 떼어 둔 별로 정확도 보고 (표적 넓히기)
│   ├── expected_yield.py            기대 발견 수: 발생률 × 통과 확률 × 관측 시간 × 측정한 감도 (Phase 12)
│   ├── export_survey.py             조사 결과를 사이트용 JSON으로 저장. 백엔드 없이도 볼 수 있다 (Phase 13)
│   └── build_debris_snapshot.py     로켓 잔해 391개의 궤도를 CelesTrak에서 받아 사이트용 JSON으로 저장 (Phase 13)
│
├── docs/
│   ├── deploy.md                    배포, 운영, 비용 안내
│   ├── maintenance.md               v1.0 이후 운영: 새 섹터 사냥, 후보가 나왔을 때
│   ├── journey.md                   Phase 0~13 진행 기록과 사냥 일지 (README에서 옮김)
│   ├── architecture.md              이 문서
│   │
│   ├── report/
│   │   └── final-report.md          최종 보고서. 결과는 이 문서를 기준으로 한다 (Phase 12)
│   │
│   ├── vision/                      방향 문서 (명세가 아니라 방향과 지킬 선)
│   │   ├── finding-our-own-planet.md   단일 트랜짓으로 새 행성 후보 찾기 (Phase 11 방향)
│   │   └── making-the-tool-legible.md  도구를 이해하기 쉽게 (같은 용어, 이어지는 설명)
│   │
│   └── observations/                실제 별에 검출기를 돌린 측정 기록
│       └── instrument-log.md           별마다의 측정 결과와 감도 실험 (Phase 11)
│
├── frontend/                        React + TypeScript
│   └── src/
│       ├── pages/                   Phase별 페이지
│       ├── components/              공통 컴포넌트
│       ├── data/                    정적 자료(행성, 프리셋). survey.json(조사 결과)과 debris.json(로켓 잔해)은 스크립트가 만든다
│       ├── lib/
│       │   ├── physics/             N-body 적분기
│       │   ├── debris/              로켓 잔해의 처리 방향, 궤도 계산, 3D 화면용 좌표 변환
│       │   └── api/                 백엔드 클라이언트
│       └── styles/                  디자인 토큰
│
└── backend/                         FastAPI (Phase 5+)
    ├── main.py
    ├── routers/
    │   ├── planets.py               NASA Exoplanet Archive
    │   ├── lightcurves.py           광도곡선 (Phase 6)
    │   ├── bls.py                   BLS 주기 탐색 (Phase 7)
    │   ├── hunt.py                  외계행성 사냥 (Phase 8)
    │   └── monotransit.py           단일 트랜짓 사냥, 풀, 내려받기 계획 (Phase 11)
    ├── services/
    │   ├── archive.py               NASA Exoplanet Archive
    │   ├── mast.py                  Lightkurve + 파일 캐시
    │   ├── bls.py                   Box Least Squares
    │   ├── hunt.py                  KIC/TIC 광도곡선, KOI/TOI 대조, 프론티어 (Kepler, TESS)
    │   ├── vetting.py               4가지 검사와 de-alias (Phase 9-A, Kepler와 TESS 공통)
    │   ├── monotransit.py           단일 트랜짓: 정합 필터, 유의성, 검사, 최소 주기, 최대 온도 (Phase 11)
    │   ├── pool_assessment.py       프론티어 풀 분류: 검출되면 행성일 수 있는 별 고르기 (Phase 11)
    │   └── fetch_plan.py            유력한 왜성 내려받기 계획 (캐시와 대조, Phase 11)
    ├── models/
    │   ├── planet.py
    │   ├── lightcurve.py
    │   ├── bls.py
    │   ├── hunt.py
    │   ├── vetting.py
    │   └── monotransit.py           남은 후보, 사냥 기록, 풀, 내려받기 계획 스키마 (Phase 11)
    ├── tests/                       pytest. 순수 계산 함수의 동작을 고정한다
    │   ├── test_archive.py
    │   ├── test_bls.py              디트렌드 창, cadence 계산, 구간 길이 제한
    │   ├── test_hunt.py             KOI/TOI 대조, 별 목록 규칙, 섹터 수 계산
    │   ├── test_hunt_api.py         HTTP 계약
    │   ├── test_vetting.py          4가지 검사, de-alias, 관측된 트랜짓 수
    │   ├── test_monotransit.py      정합 필터, 유의성, 검사, 최소 주기, 최대 온도, 사냥 기록 (Phase 11)
    │   ├── test_monotransit_api.py  단일 트랜짓 HTTP 계약 (Phase 11)
    │   ├── test_pool_assessment.py  풀 분류의 기하 계산, 실제 완전성 (Phase 11)
    │   ├── test_fetch_plan.py       내려받기 계획 (Phase 11)
    │   └── test_*.py                오프라인 도구의 순수 함수 테스트 (tally, rank, 감도 실험 3종, dossier, 예측기)
    ├── data/
    │   ├── koi_catalog.csv          KOI 스냅샷 (kepid/kepoi/disposition/period)
    │   ├── toi_catalog.csv          TOI 스냅샷 (tid/toi/disposition/period, Phase 10)
    │   ├── frontier_seeds.json      KOI에 없는 Kepler 별 목록 (Phase 9-B)
    │   ├── frontier_seeds_tess.json TOI에 없는 TESS 별 목록. 최신 섹터, 갱신은 v1.1부터 수동 (Phase 10)
    │   ├── pool_s0104.json          섹터 104 왜성 풀 (git 기록에서 복원, 100/100 검색 완료)
    │   ├── pool_s0105.json          섹터 105 왜성 풀 (git 기록에서 복원, 100/100 검색 완료)
    │   ├── pool_s0103.json          섹터 103 왜성 풀 (--pool, sub-11-21, 100/100 검색 완료)
    │   ├── pool_s0102.json          섹터 102 왜성 풀 (--pool, sub-11-27, 12-1)
    │   ├── pool_s0106.json          섹터 106 왜성 풀 (고정, 12-2)
    │   └── pool_s0107.json          섹터 107 왜성 풀 (2026-10-15 갱신본을 고정, 아직 검색 안 함)
    └── cache/                       lc_*.json · bls_*.json · mono_*.json (gitignore)
                                     mono_*.json은 사냥 결과를 저장해 다음에 바로 불러온다 (sub-11-12)
```
