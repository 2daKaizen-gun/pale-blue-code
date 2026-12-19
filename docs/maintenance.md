# 유지 모드 (v1.0 이후)

> 2026-09-27, v1.0. 결과는 [`report/final-report.md`](./report/final-report.md)에 정리했다.
> 2026-12-20, v1.1. 여기서 한 번 완성했다. 자동으로 도는 갱신은 껐고, 필요하면 이 문서대로 다시 켜서
> 이어 갈 수 있다. 멈춘 섹터별 진행 상황은 [`observations/instrument-log.md`](./observations/instrument-log.md)
> 마지막 절에 있다.

---

## 1. 자동으로 돌아가는 것

| 무엇 | 언제 | 어디 |
|---|---|---|
| CI: pytest, eslint, vitest, 프로덕션 빌드 | push와 PR마다 | `.github/workflows/ci.yml` |
| 프론티어 풀(탐색할 별 목록) 갱신: 최신 TESS 섹터에서 TOI에 없는 작은 왜성 100개 | **v1.1부터 수동으로만.** Actions 탭에서 직접 실행한다 (MAST 연결이 끊기면 3번까지 다시 시도) | `.github/workflows/frontier-refresh.yml` → `backend/data/frontier_seeds_tess.json` |

갱신 Action은 원래 매월 1일과 15일 06:00 UTC에 돌았다. 다시 켜려면 워크플로 파일에서 주석 처리한
`schedule:`과 `cron:` 두 줄을 되살린다. 마지막 자동 갱신은 2026-12-16이고, 그때 풀이 섹터 109로 바뀌었다.

갱신 Action은 목록 내용이 바뀔 때만 커밋한다. 시각만 바뀌었으면 커밋하지 않는다. 새 섹터가 나왔는지는
`git log -- backend/data/frontier_seeds_tess.json`로 확인한다.

> 주의: Railway가 GitHub 자동 배포에 연결돼 있으면, `main`에 커밋이 들어갈 때(갱신 Action 포함) 백엔드가
> 다시 켜진다. 연결을 끊지 않았다면 Railway 대시보드에서 확인한다([`deploy.md`](./deploy.md)).

---

## 2. 새 섹터 사냥하기

광도곡선 캐시(`backend/cache`)가 있는 작업 폴더에서, `backend/` 안에서 실행한다.

```bash
# 0) 추적 파일은 다음 갱신 때 굴러간다 — 먼저 섹터 파일로 고정
cp data/frontier_seeds_tess.json data/pool_s0107.json      # 섹터 번호는 파일의 latest_sector
git add data/pool_s0107.json && git commit -m "chore(hunt): freeze sector 107 into its own pool file"

# 1) 배치 단위로: 받기 → 검색 → 세기  (받기와 검색을 병렬로 돌리지 말 것 — MAST 연결 포화)
python ../scripts/fetch_plausible.py --pool data/pool_s0107.json --limit 8
python ../scripts/search_pending.py  --pool data/pool_s0107.json --limit 8
python ../scripts/tally_hunt.py      --pool data/pool_s0107.json

# 2) 풀을 다 돌면 감도와 전체 그림
python ../scripts/completeness_hunt.py --pool data/pool_s0107.json
python ../scripts/earth_size_dossier.py --pool data/pool_s01*.json
python ../scripts/expected_yield.py     --pool data/pool_s01*.json

# 3) 공개 사이트의 결과 화면(/hunt/results) 갱신 — 기본은 보고서의 다섯 섹터(102–106)
python ../scripts/export_survey.py      # 섹터를 더하려면 --pool 로 전부 적는다
```

- `export_survey.py`가 쓴 `frontend/src/data/survey.json`은 커밋한다. 숫자가 최종 보고서와 달라지면
  `surveyCopy.test.ts`가 일부러 실패한다. 테스트의 숫자만 고치지 말고 보고서와 화면 문구도 같이 맞춘다.
- 내려받기에 실패한 별(MAST 연결 끊김)은 판정을 받은 게 아니다. `not fetched`로 남고, 다음 실행 때 다시 받는다.
- 별 하나를 검색하는 데 수십 초에서 2분이 걸린다. 긴 검색은 중간에 멈추지 않는다. 멈추면 검색하던 별을 처음부터 다시 한다.
- 숫자는 손으로 세지 않는다. 캐시를 읽는 스크립트로 집계한다. 손으로 세다 틀린 적이 있어서 `tally_hunt.py`를 만들었다(sub-11-16).
- 옛 섹터도 같은 방법으로 사냥할 수 있다 (sub-11-21):
  `python ../scripts/build_frontier_seeds_tess.py --sectors 101 --n 100 --out data/pool_s0101.json`

---

## 3. 후보가 나오면

`tally_hunt.py`가 `candidates: 1`을 출력하면 아래 순서로 확인한다. 서두를 필요는 없다. 처음 나온 후보도
관측 장비 때문에 생긴 신호였다(TIC 326691903, sub-11-18).

1. **가공 전 광도곡선을 직접 본다.** 사냥 화면에서 그 별을 펼치고 "광도곡선 보기"를 누른다
   (`/api/monotransit/{name}/curve`). 밝기가 줄어든 곳이 관측 구간의 경계인지, 램프나 플레어인지,
   점 하나만 떨어진 것인지 확인한다.
2. **다섯 가지 검사를 어떻게 통과했는지 값을 본다.** 그 별의 `backend/cache/mono_tic-<TIC>.json`에서
   이벤트의 `checks`(검사별 `value`와 `passed`)를 확인한다. 걸러진 이벤트 목록은 `tally_hunt.py --rejected`로 본다.
   관측 장비 때문에 생긴 신호라면 어느 검사가 놓쳤는지 측정한다. 검사를 새로 만들어야 하면 기준값은 측정해서 정한다.
3. 그래도 후보로 남으면 `earth_size_dossier.py`로 크기, 감도, 섹터, 관측 기간을 정리한다. 한 번의 통과로
   알 수 있는 값(가능한 가장 짧은 주기, 가장 높은 평형온도, 다음 통과가 가장 빨리 올 날짜)도 함께 적는다.
   사냥 화면의 브리핑에 같은 값이 나온다.
4. **ExoFOP-TESS / TFOP**에 넘겨 추가 관측을 받는다. 광도곡선만으로는 행성으로 확정할 수 없으니,
   이 단계에서는 "행성"이 아니라 "후보"라고 부른다. 2026-12-20에 공식 페이지에서 확인한 절차는 아래와 같다.
   - **바로 올릴 수는 없다.** ExoFOP-TESS는 커뮤니티 후보(CTOI)를 2026-08-19부터 다시 받는데, 먼저
     동료 심사를 거친 학술지에 실려 온라인으로 볼 수 있어야 하고, 올리기 전에 승인을 받아야 한다
     ("Published Candidate Upload Request" 양식). 그러니 순서는 논문, 승인 요청, 업로드다.
     (<https://exofop.ipac.caltech.edu/tess/>, <https://exofop.ipac.caltech.edu/tess/candidate_help.php>)
   - **올리는 내용:** TIC 이름(TID.nn), 발견 출처, 태그, 논문 URL, 첫 메모가 필수다. 궤도 주기(일), 통과 중심
     시각(BJD), 깊이(ppm) 중 두 개 이상이 있어야 한다. 광도곡선 그림 같은 자료는 같은 태그로 그 별에 붙인다.
   - **단일 트랜짓의 한계:** TOI 작업 그룹이 CTOI로 검토하려면 주기, 통과 시각, 깊이, 지속시간 네 값이 모두
     있어야 한다. 주기를 모르는 단일 트랜짓은 두 값만으로 등록은 되지만 TOI 검토 대상은 아니다. 주기를 모를 때
     어떻게 적는지는 페이지에 없었다.
   - **TFOP:** 후보를 추가 관측하는 그룹이고, 하위 그룹 다섯 개가 지상 측광(SG1), 분광(SG2), 고해상도
     영상(SG3), 시선속도(SG4), 우주 망원경 측광(SG5)을 맡는다. 관측 장비가 없는 사람도 "general" 회원으로
     지원할 수 있다. (<https://tess.mit.edu/followup/>, <https://tess.mit.edu/followup/apply-join-tfop/>)
   - **확인하지 못한 것:** 일괄 업로드 파일 형식, 로그인 절차, CTOI가 TOI가 되는 과정. 후보가 실제로 나오면
     그때 다시 확인한다.

---

## 4. 로컬 실행

```bash
cd backend  && python -m uvicorn main:app --reload --port 8000
cd frontend && npm run dev          # http://localhost:5173 (자동으로 localhost:8000을 부름)
```

공개 사이트(Vercel)는 백엔드 없이도 열리고, 화면 위쪽 알림으로 서버가 꺼져 있다고 알려 준다. 조사 결과(`/hunt/results`)와
지구 주변(`/debris`)은 커밋된 JSON만 읽어서 백엔드 없이도 다 보인다. 데모 때만 Railway를 켠다.
비용과 절차는 [`deploy.md`](./deploy.md)에 있다.

## 5. 로켓 잔해 자료 갱신

```bash
python scripts/build_debris_snapshot.py     # → frontend/src/data/debris.json (커밋한다)
```

- CelesTrak에서 한 번 받아 저장한다. CelesTrak은 같은 자료를 자주 받지 말라고 하니 연달아 돌리지 말 것.
  스크립트를 고치며 여러 번 돌릴 때는 CSV(`https://celestrak.org/NORAD/elements/gp.php?NAME=R/B&FORMAT=CSV`)를 한 번 받아 두고 `--csv 파일`로 돌린다.
- 자주 갱신할 필요는 없다. 화면은 실시간 위치가 아니라 기준일의 궤도를 보여준다.
- 궤도가 조금씩 바뀌어 방향별 개수가 달라질 수 있다. 그러면 `lib/debris/disposal.test.ts`와
  `components/debris/debrisCopy.test.ts`가 실패하니, 달라진 이유를 확인하고 숫자를 고친다. 화면 문구는
  개수를 자료에서 세므로 고칠 필요가 없다.

3D 화면은 `/debris`에서만 내려받고, WebGL이 없거나 3D에서 오류가 나면 목록만 남는다. three.js가 첫 화면에
섞이지 않게 나누는 설정은 `vite.config.ts`의 `codeSplitting`에 있다. 이 설정을 바꿨으면 `npm run build`와
`npx vite preview` 뒤에 첫 화면을 열고, 개발자 도구의 네트워크 탭에서 `vendor-three`를 받지 않는지 확인한다.

## 6. 검사

```bash
cd backend  && python -m pytest -q
cd frontend && npm run lint && npm run build && npx vitest run
```

의존성 잠금 파일(`package-lock.json`)을 다시 만들 때는 CI와 같은 버전의 npm을 쓴다: `npx npm@11.19.0 install --package-lock-only`
(예전 npm이 선택 의존성을 빠뜨려서 `npm ci`가 실패한 적이 있다).
