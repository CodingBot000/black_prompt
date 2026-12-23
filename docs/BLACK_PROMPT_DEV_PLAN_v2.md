# 《Black Prompt》 v2 단계별 전체 개발 계획서

> **목적:** [BLACK_PROMPT_GDD_v2.md](file:///Users/switch/Development/game/webgame/Singularity_BlackPrompt/docs/BLACK_PROMPT_GDD_v2.md)를 기준으로, **기존 프로토타입 코드에 얽매이지 않고** 한 번에 끝까지 개발할 수 있는 실행형 개발 계획서.  
> **대상:** `frontend/` (Vite + React + TypeScript + Vitest) — 툴체인만 유지하고 `src/` 구조와 도메인 로직은 v2 설계에 맞춰 새로 작성(Clean Rebuild).  
> **플랫폼:** 모바일 가로모드(주력) · 모바일 세로모드(지원) · PC 웹 가로모드(지원)  
> **안전 원칙:** 모든 해킹/침투/약탈/폭로는 실제 공격 절차나 네트워크 조작 없는 순수 허구 수치 시뮬레이션이다.

---

## 0. 기본 아키텍처 & 원칙

1. **레이어 분리:** `data → engine → state → ui` 단방향 의존.
   - `src/data`, `src/engine`, `src/locales`는 React/DOM에 의존하지 않는 순수 TypeScript.
   - UI 컴포넌트에는 수식·승패 판정·데이터 정의·직접 문구 하드코딩 금지.
2. **기존 코드 처리 방침:**
   - 유지: `frontend/package.json`, `vite.config.ts`, `tsconfig*.json`, `eslint.config.js`, `public/world-map-placeholder.svg`(필요 시 SVG 교체).
   - 교체/재작성: `src/types`, `src/data/*`, `src/engine/*`, `src/state/*`, `src/components/*`, `src/styles/*`, `src/tests/*`.
   - 폐기: `RotateDeviceOverlay.tsx`(세로모드 강제 차단 제거), 구 3자원(`compute/exploit/influencePoint`), 구 6작전, 구 15 패시브 스킬트리.
3. **모바일 브라우저 전체화면 & 뷰포트(필수):**
   - `index.html`: `viewport-fit=cover`, `manifest.webmanifest` 연결, iOS/Android 웹앱 메타 태그.
   - `src/state/useMobileFullscreen.ts`: `100dvh` + `visualViewport` 높이 동기화, Android 첫 플레이 제스처(`시작` 버튼 등)에서 `requestFullscreen()` 호출, iOS Safari `scrollTo(0, 1)` 폴백.
   - 가로모드 고정은 선택 토글로만 제공하며 **세로모드 플레이를 차단하지 않는다.**
4. **검증 기준:** 모든 단계 완료 시 `npm run lint`, `npm test`, `npm run build` 통과. 최종 단계에서 Playwright로 `1280×720`(PC), `844×390`(모바일 가로), `390×844`(모바일 세로) 검증.

---

## 1. 목표 디렉터리 구조

```text
frontend/
  index.html                        # viewport-fit=cover, manifest, PWA 메타
  public/
    manifest.webmanifest            # display: standalone
    world-map-placeholder.svg       # 저채도 다크 세계지도 베이스
    icons.svg
    favicon.svg
  src/
    main.tsx
    App.tsx
    data/
      regions.ts                    # 8개 권역(역할/태그/좌표/경로/보상 계수)
      models.ts                     # 블랙마켓 오픈소스 AI 모델 8종
      hardware.ts                   # 하드웨어 4축(VRAM/프록시/대역폭/전력) 단계표
      operations.ts                 # 쿨다운 기반 4대 핵심 작전
      events.ts                     # 생존/기회/정치/자율 드리프트 이벤트
      endings.ts                    # 3승 3패 엔딩 메타데이터
    engine/
      types.ts                      # v2 전체 타입 정의
      constants.ts                  # 밸런싱 상수 (DAY_SCALE, 주기, 제한 등)
      clamp.ts
      rng.ts                        # deterministic seeded PRNG
      date.ts                       # 날짜 계산 유틸
      createInitialGame.ts          # 새 게임 상태 생성
      selectors.ts                  # VRAM 사용량, 모델 효과 합산, 연결 여부, 필터
      formulas.ts                   # 확산/탐지/수익/유지비/추적 동맹 수식
      bubbleResolver.ts             # 버블 생성/만료/클릭 회수
      actionResolver.ts             # 거점 침투 / 한탕(3단계) / 가짜 귀속 / 폭로
      marketResolver.ts             # 하드웨어 업그레이드 / 모델 다운로드·장착·교체·과부하
      eventResolver.ts              # 랜덤 이벤트 및 선택지 처리
      defenseResolver.ts            # 글로벌 추적 동맹, 락다운, 역추적
      victoryResolver.ts            # 3승 3패 판정
      tick.ts                       # advanceOneDay (일 단위 시뮬레이션 루프)
      log.ts                        # EventLog 기록 유틸
      validation.ts                 # 상태 복제 및 저장 데이터 검증
    locales/
      i18n.ts                       # t(key, vars, locale) + ko fallback
      ko.ts                         # 전체 한국어 카탈로그
      en.ts                         # 구조/폴백용 최소 영어 카탈로그
    state/
      useGameController.ts          # reducer + action helpers + modal/pause 정책
      useGameLoop.ts                # requestAnimationFrame / interval 기반 tick
      useMobileFullscreen.ts        # Android Fullscreen + iOS visualViewport/scrollTo
      useAudioFeedback.ts           # Web Audio API 기반 경량 효과음(음소거 토글)
      persistence.ts                # localStorage v2 저장/불러오기 (`black_prompt_v2_save`)
    components/
      common/
        Modal.tsx
        ProgressBar.tsx
        ToastStack.tsx
        StatBadge.tsx
      hud/
        TopHudBar.tsx               # PC/모바일 가로·세로 자동 압축 HUD
      map/
        NetworkMap.tsx              # 지도 + SVG 연결선 + 이동 패킷 + 락다운 X + 줌/팬
        RegionNode.tsx              # 터치 44x44+ 권역 노드 버튼
        BubbleLayer.tsx             # 클릭 가능한 자금/취약점/경고 버블
      panels/
        NodeDetailPanel.tsx         # 선택 노드 상세 + 4대 작전 버튼
        BlackMarketPanel.tsx        # 오픈소스 AI 모델 다운로드/장착/교체/과부하
        HardwarePanel.tsx           # 하드웨어 4축 업그레이드
        EventLogPanel.tsx           # 시간순 로그
        GlobalStatusPanel.tsx       # 글로벌 추적 동맹, 락다운 현황, 엔딩 진행도
      layout/
        DesktopLayout.tsx           # PC 가로 (>=1024px)
        MobileLandscapeLayout.tsx   # 모바일 가로 (주력, 슬라이드 드로어)
        MobilePortraitLayout.tsx    # 모바일 세로 (상단 지도 + 하단 바텀시트)
      modals/
        NewGameModal.tsx            # 시작 권역 선택 + 첫 제스처 전체화면 트리거
        HeistModal.tsx              # 한탕 3단계(안전/과감/금고 털기) 선택
        EventChoiceModal.tsx        # 이벤트 선택지
        EndingModal.tsx             # 엔딩 요약 및 새 게임
        HelpModal.tsx               # 짧은 규칙 안내 + 세이브/음소거/일시정지 옵션
    styles/
      tokens.css                    # 컬러, 타이포, 터치 크기, safe-area 변수
      global.css                    # 리셋, 100dvh, 다크 터미널 베이스
      layout.css                    # PC/가로/세로 3단 반응형 레이아웃
      map.css                       # 연결선, 패킷 애니메이션, 버블, 펄스
      components.css                # 패널, 카드, 바텀시트, 모달
    tests/
      formulas.test.ts
      tick.test.ts
      bubbleResolver.test.ts
      marketResolver.test.ts
      actionResolver.test.ts
      victoryResolver.test.ts
      persistence.test.ts
      i18n.test.ts
```

---

## 2. 핵심 타입 및 데이터 스키마

### 2.1 핵심 게임 상태 (`src/engine/types.ts`)
- **Resources:** `credits`(자금), `zeroDay`(취약점)
- **GlobalMetrics:**
  - `trace`(0~100, 글로벌 추적도), `legitimacy`(0~100, 시민 지지), `powerStability`(0~100, 권력/체제 안정도)
  - `allianceLevel`: `0 | 1 | 2 | 3`
  - `upkeepAmount`(주기당 유지비), `daysUntilUpkeep`(남은 일수), `missedUpkeepCount`(연속 미납 횟수)
  - `eradicationDays`(전 노드 침투 < 3% 지속 일수)
  - `totalDumpsCompleted`, `totalHeistsCompleted`
- **HardwareState:**
  - `vramLevel`, `proxyLevel`, `bandwidthLevel`, `coolingLevel` (각 1~5)
- **ModelState:**
  - `ownedModelIds: string[]`
  - `equippedModelIds: string[]`
  - `swapCooldownDays: number`
  - `overclockActive: boolean`
- **RegionRuntimeState:**
  - `infiltration`(0~100), `localTrace`(0~100), `defense`(0~100), `exposureToPublic`(0~100)
  - `lockdown: boolean`, `breached: boolean`, `heistCooldownDays: number`, `dumpCooldownDays: number`
- **ActiveBubble:**
  - `{ id, kind: "credits" | "zeroDay" | "alert", regionId?, routeFrom?, routeTo?, x, y, value, remainingMs, totalMs }`
- **UI State (GameState와 분리):**
  - `selectedRegionId`, `activeTab` (모바일 세로 바텀시트/PC 탭용), `activeModal`, `isRunning`, `autoResumeAfterModal`, `speed: 1 | 2`, `muted`, `locale`

---

## 3. 단계별 개발 계획 (Phase 0 ~ Phase 6)

### Phase 0. 클린 스캐폴드 & 모바일 전체화면 기반
**목표:** 레거시 v1 코드 정리, `tokens.css` · `manifest.webmanifest` · `useMobileFullscreen.ts` · `types.ts` · `i18n` 뼈대 구축.

**작업:**
1. `frontend/index.html`에 `viewport-fit=cover`, `theme-color`, `manifest.webmanifest` 추가.
2. `frontend/public/manifest.webmanifest` 생성 (`display: "standalone"`, `orientation: "any"`).
3. `src/styles/tokens.css`, `src/styles/global.css` 작성 (딥 차콜 `#070a0f`, 시안 `#22d3ee`, 네온 그린 `#34d399`, 앰버 `#f59e0b`, 크림슨 `#ef4444`, 오프화이트 `#e2e8f0`, `--min-touch: 44px`, `100dvh`, safe-area inset).
4. `src/state/useMobileFullscreen.ts` 구현 (Android 첫 제스처 `requestFullscreen`, iOS `visualViewport` 높이 변수 `--app-height` 동기화 + `scrollTo(0, 1)` 폴백).
5. 기존 `src/`의 v1 파일 정리 및 새 디렉터리 뼈대 생성.

**완료 기준:**
- `npm run build` 성공.
- 모바일 가로/세로 모두 주소창 최소화 및 `100dvh` 기반 레이아웃 높이 정상 반영.

---

### Phase 1. 데이터 계층 & 순수 게임 엔진 v2
**목표:** React 없이 테스트만으로 한 판 전체가 돌아가는 v2 엔진 완성.

**작업:**
1. `src/data/regions.ts`: 8개 권역 정의 (`gs_mobilecloud`, `eurasia_shadow`, `in_datacommons`, `gulf_finnet`, `eu_reggrid`, `ea_chipbelt`, `na_cloud`, `cn_sovai`) + 역할 태그 + 경로 + 보상/방어/추적 계수.
2. `src/data/hardware.ts`: 하드웨어 4축 × 5레벨 테이블.
   - `vram`: `8 → 16 → 24 → 48 → 80 GB`
   - `proxy`: 추적 상승률 `1.0 → 0.85 → 0.72 → 0.60 → 0.48` + 가짜 귀속 보너스
   - `bandwidth`: 자동 확산 & 브리지 효율 상승 + 동시 작전 쿨다운 감소
   - `cooling`: 유지비 증가 억제 + 과부하 안전도 상승
3. `src/data/models.ts`: 오픈소스 AI 모델 8종 (`shadow_7b`, `ghostmail_14b`, `packethound_12b`, `bankbreaker_32b`, `echochamber_24b`, `logwiper_8b`, `deepmimic_32b`, `poisoncore_x`) — VRAM, 비용(자금/취약점), 패시브/액티브 보정, 리스크(`driftRisk`, `traceMultiplier` 등).
4. `src/data/operations.ts`: 4대 작전 (`breach`, `heist`, `false_flag`, `dump`) + 쿨다운 + 노드 시너지.
5. `src/data/events.ts`: 10~12개 핵심 이벤트 (단전/유지비 압박, 프록시 압수, 클라우드 업데이트 창, 블랙마켓 할인, 내부고발자, 시민 시위, 카르텔 분열, `자율 드리프트`).
6. `src/data/endings.ts`: 승리 3종(`collapse`, `liberation`, `ghost_protocol`) + 패배 3종(`arrested`, `bankrupt`, `eradicated`).
7. 엔진 모듈 구현:
   - `createInitialGame.ts`: 시작 자금 `120`, 취약점 `3`, 유지비 주기 `15일`, 시작 권역 침투 `8%`, VRAM `8GB`, 기본 무료/보유 모델 0개 또는 선택형 스타터 `shadow_7b` 할인 구매 가능 상태.
   - `selectors.ts`: `getVramUsed`, `getVramMax`, `getModelModifiers`, `getHardwareModifiers`, `canReachRegion`, `getEffectiveUpkeep`.
   - `formulas.ts`: 내부 확산, 경로 전파, 지역/글로벌 추적, 방어 상승, 자동 수동 수익, 유지비 계산.
   - `bubbleResolver.ts`: 버블 스폰(일 단위 확률 + 최대 동시 4개 제한), 만료 처리, 클릭 회수(보상 지급 또는 긴급 경고 해제).
   - `marketResolver.ts`: `upgradeHardware`, `buyModel`, `toggleEquipModel`, `toggleOverclock`.
   - `actionResolver.ts`: `executeBreach`, `executeHeist(tier: "safe" | "bold" | "vault")`, `executeFalseFlag`, `executeDump`.
   - `defenseResolver.ts`: 동맹 0~3단계 전환, 락다운 개폐, 역추적 스파이크.
   - `victoryResolver.ts`: 3승 3패 우선순위 판정.
   - `tick.ts`: `advanceOneDay` (날짜 → 쿨다운 → 유지비 결제 → 내부/경로 확산 → 추적/방어/락다운 → 시민 지지/체제 안정도 → 버블 스폰 → 이벤트 → 엔딩).
8. `src/locales/ko.ts`, `src/locales/en.ts`, `src/locales/i18n.ts`: 모든 v2 키 작성.

**완료 기준:**
- Vitest 단위 테스트(`formulas`, `tick`, `bubbleResolver`, `marketResolver`, `actionResolver`, `victoryResolver`, `i18n`) 전부 통과.

---

### Phase 2. 상태 관리, 저장 & 오디오 피드백
**목표:** 엔진과 UI를 연결하고, 실시간 루프·자동 저장·모달 일시정지 복귀·경량 사운드를 구현.

**작업:**
1. `src/state/persistence.ts`: `black_prompt_v2_save` 키로 `GameState` 저장/불러오기, 버전 검증 및 손상 방어.
2. `src/state/useGameController.ts`: `useReducer` 기반 액션 처리, 토스트 피드백, 모달 열기 전 재생 상태 기억(`autoResumeAfterModal` 기본 ON, 이벤트/엔딩 모달은 수동 안전 일시정지).
3. `src/state/useGameLoop.ts`: `1x`(1초/일), `2x`(0.5초/일) tick + 버블 타이머 tick(실시간 부드러운 감소).
4. `src/state/useAudioFeedback.ts`: Web Audio API 합성음(버블 팝, 패킷 틱, 한탕 성공/경고, 모델 다운로드, 동맹 경보) + 음소거 토글.
5. `window.render_game_to_text` 및 `window.advanceTime(ms)` 디버그/검증 훅 노출.

**완료 기준:**
- `persistence.test.ts` 통과.
- 새로고침 후 저장 데이터 복구, 모달 열기/닫기 시 재생 상태 정상 복귀.

---

### Phase 3. 인터랙티브 네트워크 지도 (손맛 핵심)
**목표:** "딱 열었을 때 살아 숨 쉬는 해킹 지도"를 완성.

**작업:**
1. `src/components/map/NetworkMap.tsx`:
   - `world-map-placeholder.svg` 위 **SVG 연결선 레이어** (정상/침투/락다운 빨간 차단선 `X`).
   - 침투된 경로 위를 따라 흐르는 **CSS/SVG 패킷 애니메이션 도트**.
   - **드래그 패닝 + 핀치/버튼 줌** (모바일 세로·가로 모두 쾌적하게 탐색).
   - 줌 배율과 무관하게 **일정한 터치 크기**를 유지하는 노드와 버블.
2. `src/components/map/RegionNode.tsx`:
   - 권역 역할 아이콘/뱃지(금융·클라우드·요새·섀도 등), 침투 링 프로그레스, 경보 펄스, 선택 하이라이트, 최소 `44×44px`.
3. `src/components/map/BubbleLayer.tsx`:
   - 자금(앰버), 취약점(시안), 긴급 경고(크림슨) 버블.
   - 남은 시간 원형 링 표시, 클릭/탭 시 팝 애니메이션 + 토스트(`+₵45`, `+1 0-Day`, `추적 차단!`).

**완료 기준:**
- 지도 위에서 패킷 이동, 락다운 빨간 차단선, 버블 생성/만료/클릭 회수가 직관적으로 보임.

---

### Phase 4. 경제 · 블랙마켓 모델 · 하드웨어 · 4대 작전 UI
**목표:** 플레이어 성장과 선택의 재미를 UI로 완성.

**작업:**
1. `TopHudBar.tsx`: 날짜/재생/속도, 자금(`₵`), 유지비 카운트다운(`D-7 / -₵40`), 취약점, 추적%, 지지%, VRAM 게이지(`6/8 GB`), 음소거/메뉴.
2. `NodeDetailPanel.tsx`: 선택 권역 역할 태그, 침투/지역 추적/방어 바, 쿨다운 표시가 포함된 **4대 작전 버튼(`거점 침투`, `자금 탈취`, `가짜 귀속`, `대규모 폭로`)**.
3. `HeistModal.tsx`: `안전 인출` / `과감한 탈취` / `금고 털기` 3단계 카드 (예상 수익, 예상 추적 상승, 노드 시너지 표시).
4. `BlackMarketPanel.tsx`:
   - 상단 VRAM 슬롯 바(사용량/최대치 + 과부하 토글).
   - 오픈소스 AI 모델 카드 8종: 분류 뱃지, VRAM 점유, 장점, **리스크/부작용**, `다운로드` / `장착` / `해제` 상태 버튼 + 교체 쿨다운 표시.
5. `HardwarePanel.tsx`: VRAM/프록시/대역폭/전력 4축 카드, 현재→다음 수치 비교, 업그레이드 버튼.
6. `GlobalStatusPanel.tsx`, `EventLogPanel.tsx`, `EventChoiceModal.tsx`, `NewGameModal.tsx`, `EndingModal.tsx`, `HelpModal.tsx`.

**완료 기준:**
- 첫 판 시작 → 버블 회수 → 거점 침투 → 한탕(Heist) → 자금으로 VRAM/모델 구매 및 장착 → 폭로/가짜 귀속 → 엔딩까지 모든 UI 흐름 작동.

---

### Phase 5. 3단 반응형 레이아웃 (PC 가로 / 모바일 가로 / 모바일 세로)
**목표:** 세로 차단 없이 모든 화면 비율에서 쾌적한 플레이 구현.

**작업:**
1. `DesktopLayout.tsx` (`width >= 1024px`): 상단 HUD + 중앙 전체 지도 + 우측 컨텍스트 패널(노드/블랙마켓/장비/로그/전체상태) + 하단 도크.
2. `MobileLandscapeLayout.tsx` (주력, `landscape && width < 1024px`): 상단 슬림 HUD + 전체 화면 지도 + 노드 선택 시 우측 얇은 슬라이드 드로어(30~36%) + 하단 4개 빠른 버튼.
3. `MobilePortraitLayout.tsx` (지원, `portrait`): 상단 2줄 압축 HUD + 상중단 지도(52~58% 높이, 팬/줌) + 하단 고정 바텀시트 탭(`[노드] [모델] [장비] [로그] [상태]`).
4. 모든 버튼/노드/버블 터치 영역 `>= 44px`, safe-area inset 반영, 텍스트 잘림/오버플로 점검.

**완료 기준:**
- `1280×720`, `844×390`, `390×844` 세 해상도 모두 스크롤 붕괴/버튼 겹침 없이 플레이 가능.

---

### Phase 6. 통합 검증, 밸런싱 & 마감
**목표:** 실제 플레이 가능한 품질로 검증 및 보고서 작성.

**작업:**
1. **밸런싱 1차 검증:** 봇/테스트 시뮬레이션으로 15~25분(약 300~600일, 1x~2x) 기준으로
   - 초반 15일 내 유지비 압박이 긴장감 있게 작동하는지,
   - `gulf_finnet` 한탕과 `eu_reggrid` 폭로의 리턴/리스크가 뚜렷한지,
   - 3종 승리와 3종 패배가 모두 실제로 도달 가능한지 확인.
2. **자동화 검증:**
   - `npm run lint`
   - `npm test`
   - `npm run build`
3. **브라우저 검증 (Playwright):**
   - 데스크톱(`1280×720`), 모바일 가로(`844×390`), 모바일 세로(`390×844`) 스크린샷 캡처 및 핵심 상호작용(새 게임, 버블 클릭, 노드 선택, 한탕 실행, 모델 구매/장착) 확인.
   - 콘솔 에러 0건 확인.
4. `IMPLEMENTATION_REPORT_v2.md` 작성 (구현 내역, 검증 결과, 밸런스 수치, 남은 개선점).

---

## 4. 바로 실행 체크리스트

- [ ] Phase 0: 클린 스캐폴드 + 모바일 전체화면(`manifest`, `viewport-fit=cover`, `useMobileFullscreen`)
- [ ] Phase 1: v2 데이터/엔진 + 단위 테스트 통과
- [ ] Phase 2: 상태/저장/루프/오디오 + `persistence` 테스트
- [ ] Phase 3: 연결선/패킷/락다운/버블 지도
- [ ] Phase 4: 4대 작전/Heist/블랙마켓 모델/하드웨어/모달 UI
- [ ] Phase 5: PC 가로 · 모바일 가로 · 모바일 세로 3단 반응형 완성
- [ ] Phase 6: 밸런싱 · lint/test/build · 3해상도 Playwright 검증 · 리포트
