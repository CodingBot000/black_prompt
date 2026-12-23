# 《Black Prompt》 v2 구현 보고서

## 1. 구현 요약

[BLACK_PROMPT_GDD_v2.md](file:///Users/switch/Development/game/webgame/Singularity_BlackPrompt/docs/BLACK_PROMPT_GDD_v2.md)와 [BLACK_PROMPT_DEV_PLAN_v2.md](file:///Users/switch/Development/game/webgame/Singularity_BlackPrompt/docs/BLACK_PROMPT_DEV_PLAN_v2.md)에 따라 기존 v1 `frontend/src/` 코드를 정리하고 **v2 구조로 전면 재개발**했습니다.

- **핵심 콘셉트:** AI 카르텔이 장악한 디스토피아에서 지하 해커 조직 `Black Prompt`의 일원으로 침투·약탈·폭로하며, 블랙마켓 오픈소스 AI 모델을 VRAM에 장착해 싸우는 실시간 전략 시뮬레이션
- **지도 & 손맛:** 정적 원형 버튼 지도 → **동적 SVG 연결선 + 이동 패킷 애니메이션 + 락다운 빨간 차단선(`X`) + 줌/패닝 + 클릭 버블(`₵`/`0D`/`!`)**
- **경제 & 생존:** `자금(₵)` · `0-Day 취약점` · **15일 주기 유지비(Upkeep)** · `글로벌 추적(Trace)` · `시민 지지(Legitimacy)` · `체제 안정도`
- **성장 구조:** **하드웨어 4축(VRAM/프록시/대역폭/전력) 5레벨 업그레이드** + **블랙마켓 오픈소스 AI 모델 8종 다운로드/장착/교체/과부하** (`Shadow-7B`, `LogWiper-8B`, `PacketHound-12B`, `GhostMail-14B`, `EchoChamber-24B`, `BankBreaker-32B`, `DeepMimic-32B`, `PoisonCore-X`)
- **4대 핵심 작전:** `거점 침투` · `자금 탈취(Heist 3단계: 안전/과감/금고 털기)` · `가짜 귀속` · `대규모 폭로`
- **멀티 플랫폼 반응형 & 모바일 전체화면:**
  - `RotateDeviceOverlay` 폐기 → **PC 가로 / 모바일 가로(주력 슬라이드 드로어) / 모바일 세로(하단 고정 바텀시트)** 지원
  - `index.html`(`viewport-fit=cover`, standalone PWA 메타), `public/manifest.webmanifest`, `useMobileFullscreen.ts`(`100dvh` + `visualViewport` 동기화, Android 첫 제스처 `requestFullscreen`, iOS Safari `scrollTo(0, 1)` 폴백)

## 2. 검증 결과

| 항목 | 명령 / 환경 | 결과 |
|---|---|---|
| Lint | `npm run lint` | 통과 (0 errors, 0 warnings) |
| 단위 테스트 | `npm test` (Vitest) | 통과 (8 test files, 25 tests) |
| 프로덕션 빌드 | `npm run build` (`tsc -b && vite build`) | 통과 (`dist/assets/index-D8ZXOqMq.js`, `67ms`) |
| 브라우저 검증 | Playwright + Google Chrome (`1280×720`, `844×390`, `390×844`) | 통과 (콘솔/페이지 에러 `0건`) |

스크린샷 산출물:
- `frontend/output/v2/desktop-newgame.png`
- `frontend/output/v2/desktop-gameplay.png`
- `frontend/output/v2/desktop-market.png`
- `frontend/output/v2/mobile-landscape.png`
- `frontend/output/v2/mobile-portrait-clean.png`

## 3. 개발 중 발견한 이슈 및 해결 내역

1. **ESLint `react-hooks/set-state-in-effect` 오류** (`useGameController.ts`)
   - `useEffect` 안에서 엔딩/이벤트 모달을 동기 `setUi`로 열던 패턴을 `effectiveModal` 파생 계산으로 교체해 해결.
2. **Playwright 기본 Chromium revision 미설치**
   - `chromium_headless_shell-1217` 바이너리 부재로 기본 실행 실패 → 로컬 `/Applications/Google Chrome.app` 지정으로 해결.
3. **초반 버블 겹침** (`bubbleResolver.ts`)
   - 시작 권역 1곳만 침투된 상태에서 버블 4개가 겹치던 현상 → 극좌표 분산 배치 및 최소 거리(`9.5`) 체크 로직 추가.
4. **모바일 세로 상단 HUD/토스트 겹침 및 잘림** (`layout.css`)
   - `390×844` 세로 화면에서 `VRAM 0/8` pill 미세 잘림과 토스트가 HUD 2번째 줄을 가리는 현상 확인 → `.hud-stats` `flex-wrap: wrap` + 축소 패딩 + `.toast-stack` top 위치 보정 후 재검증 완료.

## 4. 남은 개선 제안

1. 실제 모바일 실기기(iOS Safari / Android Chrome)에서 주소창 숨김 및 핀치 줌 감도 미세 조정
2. 15~25분 한 판 기준 자동 봇 시뮬레이션을 통한 후반 밸런싱(특히 `PoisonCore-X` 자율 드리프트 빈도와 유지비 곡선)
3. `src/locales/en.ts` 영어 전체 번역 보강 및 저장 슬롯 다중화
