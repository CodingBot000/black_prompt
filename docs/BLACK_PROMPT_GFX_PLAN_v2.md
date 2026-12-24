# 《Black Prompt》 B안 그래픽 리뉴얼 작업 계획서

> **목표:** 차갑고 딱딱한 터미널 프로토타입 느낌을 벗어나, **눈이 편하고 직관적인 세련된 모바일 전략 게임 비주얼**로 업그레이드한다.  
> **범위:** 생성형 세계지도 배경 일러스트 + 역할/모델/장비/작전 SVG 아이콘 체계 + 곡선 네트워크 패킷 + 소프트 글래스 딥 네이비 팔레트.

---

## 1. 작업 단계

### Step 1. 세계지도 배경 일러스트 생성 & 배치
- `image-generator`로 **저채도 딥 네이비/슬레이트 톤의 스타일라이즈드 세계지도 배경** 생성 (텍스트/라벨/경로선 없음, 대륙 윤곽만 또렷하고 부드럽게, 미세 도트/해안선 발광).
- 저장 위치: `frontend/public/world-map-bg.png` (기존 `world-map-placeholder.svg` 대체, 로드 실패 시 다크 네이비 그라데이션 폴백 유지).

### Step 2. 통합 벡터 아이콘 시스템 (`src/components/common/GameIcons.tsx`)
- **거점 역할 아이콘 8종 (`RoleIcon`):** `spread`(안테나), `shadow`(유령/마스크), `growth`(신호파), `finance`(금고/코인), `media`(확성기), `hardware`(CPU 칩), `cloud_hub`(클라우드 서버), `fortress`(방패 성벽)
- **모델 카테고리 엠블럼 7종 (`ModelCategoryIcon`):** `stealth`, `spread`, `recon`, `heist`, `propaganda`, `evasion`, `forbidden`
- **하드웨어 아이콘 4종 (`HardwareIcon`):** `vram`, `proxy`, `bandwidth`, `cooling`
- **작전 버튼 아이콘 4종 (`OperationIcon`):** `breach`, `heist`, `false_flag`, `dump`
- **자물쇠 아이콘 (`LockIcon`):** 망 분리(락다운) 차단 표시용

### Step 3. 지도 그래픽 업그레이드 (`NetworkMap.tsx`, `RegionNode.tsx`, `map.css`)
- 배경 이미지를 생성한 `world-map-bg.png`로 교체 (`object-fit: cover`, 은은한 오버레이 비네트로 가독성 확보).
- 직선 `<line>` 연결선을 **부드러운 2차 베지어 곡선(`<path>`)** 으로 변경.
- 활성 경로 위를 따라 흐르는 **둥근 글로우 패킷(`animateMotion` / dash pulse)** 추가.
- 망 분리(락다운) 경로 중앙에 **붉은 자물쇠 뱃지** 표시.
- `RegionNode` 원 안에 **`RoleIcon` + 침투율 `%`** 배치해 글자를 안 읽어도 역할을 0.5초 만에 인식.

### Step 4. 패널 & 카드 친화적 UI 업그레이드
- **블랙마켓 (`BlackMarketPanel.tsx`):** 카드 좌측 카테고리 컬러 바 + `ModelCategoryIcon` 엠블럼 배지 + 장착 시 은은한 글로우.
- **장비 (`HardwarePanel.tsx`):** `HardwareIcon` + **5칸 블록 레벨 게이지(`■■■■□`)**.
- **거점 (`NodeDetailPanel.tsx`):** 4대 작전 버튼에 `OperationIcon` 배치 + 부드러운 라운드 버튼.

### Step 5. 소프트 딥 네이비 팔레트 (`tokens.css`, `global.css`, `components.css`)
- 순수 검정(`#070a0f`) → **눈이 편한 딥 네이비/슬레이트(`#0a1322` ~ `#14233b`)** 베이스.
- 카드/패널: **반투명 소프트 글래스 + 둥근 모서리(`12~14px`) + 은은한 하이라이트 보더**.

### Step 6. 검증 · 커밋 · 푸시 · Vercel 배포
- `npm run lint`, `npm test`, `npm run build` 통과 확인.
- Playwright 모바일 세로(`390×844`) · 모바일 가로(`844×390`) · 데스크톱(`1280×720`) 스크린샷 검증.
- GitHub `main` 커밋·푸시 및 Vercel 프로덕션 배포.
