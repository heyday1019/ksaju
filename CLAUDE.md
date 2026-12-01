@AGENTS.md

# CLAUDE.md — KSaju Project Context

> 이 파일은 Claude Code가 자동으로 읽는 프로젝트 컨텍스트입니다.
> 프로젝트 루트에 두고 git에 커밋하세요. 방향이 바뀌면 이 파일을 업데이트하세요.
>
> 상단의 `@AGENTS.md`는 Next.js 16 breaking-change 경고를 import 합니다. 기술/빌드 노트는 그쪽에서 관리합니다.

---

## 🎯 프로젝트 한 줄 정의

**KSaju** = 외국인 K-pop 팬(10-20대)을 위한 **공유용 사주 궁합 카드 생성기**.
"내 최애(bias)와 나의 사주 궁합"을 재밌고 아름다운 카드로 만들어 SNS에 공유하게 하는 바이럴 소셜 토이.

- **도메인:** ksaju.me
- **타겟:** 영어권 외국인 K-pop 팬, Gen Z (10-20대)
- **무드:** 가볍고, 재밌고, 공유하고 싶은 (NOT 진지한 운명 상담)
- **태그라인:** "Saju, but make it K." (또는 진화 가능)

## 🏆 포지셔닝 / Wedge (왜 이 방향인가)

경쟁자(Seoul Saju, Sajume)는 **깊이 있는 유료 사주 리포트 서비스**다.
우리는 그들과 깊이로 경쟁하지 **않는다**. 대신:

| 경쟁자 | KSaju |
|---|---|
| 7,000자 진지한 리포트 | 짧고 재밌는 공유 카드 |
| 유료 리딩 판매 | 무료 + 바이럴 |
| 일반 자기이해 | K-pop 팬덤 네이티브 |
| 트랜잭션 | 소셜·커뮤니티·콘텐츠 브랜드 |

**핵심 원칙:** 궁합 점수는 *계산*한다(규칙 기반). 깊은 *해석*은 하지 않는다.
짧고 fun한 리딩만 LLM으로 생성. 명리학 깊이 엔진과 경쟁 금지.

## 📦 MVP 범위 (v1) — 딱 이것만

> **🔄 방향 업데이트 (2026-05-27):** 사용자 결정으로 **"내 사주가 메인"**으로 피벗 + 범위 확장.
> 새 구조: **① 내 사주 + 가벼운 fun 운세(금전/연애/올해) ② '인연' 별도 페이지 = K-pop 스타 궁합 + 일반 상대 궁합.**
> - 핵심 흐름: `생일 입력 → 내 사주 결과(+fun 운세) → 공유` / 별도 메뉴 `인연`에서 궁합.
> - 멀티페이지(라우팅 `/`, `/inyeon`)로 골격 전환 예정.
> - 운세는 **규칙기반 짧고 fun한 카드**(LLM 미사용) — "깊은 리딩 금지 / depth 비경쟁" 원칙 유지.
> - 상세 decompose(사이클 9 운세 / 10 멀티페이지 / 11 인연)는 `task-log.md` 2026-05-27 "향후 계획" 참고.
> - ⚠️ 본 MVP 섹션·포지셔닝 원문은 궁합 중심이었음 → 향후 정식 재작성 필요.

**핵심 사용자 흐름:**
1. 랜딩 (한지 미감, 밝고 fun)
2. 내 생일 입력 (+ 출생시간 선택사항)
3. 최애(bias) 선택 — 아이돌 DB에서 검색·탭
4. "Reveal compatibility ✨" 탭
5. 공유 카드 생성: 궁합 점수 + 오행 관계 + 짧은 fun 리딩 + 양쪽 사주 미니 + ksaju.me 워터마크
6. Share (IG Story / TikTok 다운로드)
7. "Check another idol" 반복 루프

**⛔ v1에서 만들지 말 것 (스코프 규율):**
- 개인 풀 사주 리딩 (나중)
- 깊은 분석 리포트 (경쟁자 영역, 금지)
- 타로, 작명 등 부가 기능 (나중)
- 회원가입 강제 (마찰 최소화, 게스트 우선)

## 🎨 디자인 방향 — "백의민족 한지" 라이트 우선

- **기본 = 라이트 모드 (한지 테마)**, Cosmic Korean = 다크 모드 토글
- next-themes 사용, defaultTheme="light"

**라이트 팔레트 (백의민족):**
- 한지 `#FBF6E8` (background) / 백자 `#FFFFFF` (card)
- 묵 `#1A1A2E` (foreground) / 진달래 `#C8385A` (primary)
- 단청황 `#C49A3F` (accent) / 청자 `#88B0BC` (sub)

**다크 팔레트 (Cosmic Korean):**
- Cosmic Navy `#0F0828` / Saju Pink `#FF4D8D` / Korean Gold `#F4C95D` / Hanji Cream `#FFF6E5`

**모티프:** 창호지 텍스처, 창살(井자) 프레임, 한글 자음(ㅎ) 배경 디자인 요소
**폰트:** Gowun Batang/Nanum Myeongjo(한글 명조), Geist+Inter(영문), Pretendard(한글 본문)
**로고:** 낙관(落款) 도장 미감 — 井 격자 + 四柱 한자 (또는 SA·JU), 인주 빨강 `#B5304A`

## 🛠️ 기술 스택 (확정)

- Next.js 16.2 + React 19.2 + TypeScript 5.9
- Tailwind v4 (CSS-first `@theme` 블록, globals.css에 토큰)
- shadcn/ui (Maia 프리셋, Radix 기반) — form/select 포함
- Supabase (SSR) — 백엔드/DB (Phase 후반)
- **사용자 사주 변환(완료):** `@fullstackfamily/manseryeok` 1.0.8 (KASI 기반, 진태양시 보정). `src/lib/saju.ts`의 `birthToSaju`가 사용자 생일 → 4기둥 한자 변환. server-only + `calcUserSaju` Server Action 경유(~300KB를 클라이언트에서 제외).
- **궁합 엔진(완료):** `src/lib/compatibility.ts` — 한자 4기둥 2개를 받아 0-100 점수 + fun 레이블 산출. 명리학 규칙(천간합/충, 오행 상생·상극, 지지 삼합/육합/충) 기반. 23개 vitest 테스트.
- 보조: date-fns-tz, next-themes, next-intl, react-hook-form, zod, vitest
- 배포: Vercel (마지막 단계), 도메인 ksaju.me

**보류 cycle:** 자체 사주 계산기(`docs/superpowers/plans/2026-05-22-saju-calculation.md`) — Tasks 1-3 commit(`bba3d7b`/`0d30570`/`0df88da`/`8b49d07`)은 보존(도메인 상수·타입을 궁합 엔진이 재사용 중). Task 4 커밋은 revert(`b011acd`). 향후 manseryeok 정확도 부족 시 부활 검토.

## 🔮 사주 + 궁합 흐름

```
사용자 생일 → manseryeok → 4기둥 한자(8자) ─┐
                                              ├→ compatibility.ts → score + label
아이돌 (DB pre-computed 한자) ────────────────┘
```

- 한자 4기둥 = 천간(stem) + 지지(branch) × 4 = "壬申·己酉·辛卯·..." 형식
- 도메인 상수/타입: `src/lib/saju-data.ts` (HEAVENLY_STEMS, EARTHLY_BRANCHES, WUXING_PRODUCE, WUXING_CONTROL), `src/lib/saju-types.ts` (WuXing, HeavenlyStem, EarthlyBranch)
- 궁합 엔진 사용:

```typescript
import { calcCompatibility, normalizeIdolSaju } from '@/lib/compatibility';

const me   = { year: '壬申', month: '己酉', day: '辛卯' };  // manseryeok 출력에서 추출
const idol = normalizeIdolSaju(idolDbEntry.saju);            // DB 객체 → 한자 문자열
const r = calcCompatibility(me, idol);
// r.score (0-100), r.label, r.breakdown.{dayMaster, elementBalance, branch}
```

## 🎴 아이돌 DB

- **위치:** `data/ksaju-idol-db.json` (**124명 / 24개 그룹**, 사주 사전 계산됨)
- **그룹:** BTS, BLACKPINK, NewJeans, IVE, aespa, LE SSERAFIM, TWICE, Stray Kids, ENHYPEN, TXT, ITZY, (G)I-DLE, Red Velvet, IU, SEVENTEEN, NCT, ATEEZ, ZEROBASEONE, RIIZE, EXO, SHINee, MAMAMOO, GOT7, NMIXX
- **스키마:** `{ id, name, group, birthdate, saju: { year:{kr,hanja}, month:{kr,hanja}, day:{kr,hanja}, dayMaster } }`
- ⚠️ NewJeans/IVE/LE SSERAFIM 생일은 웹 검증됨. 나머지는 재확인 권장(나무위키)
- **DB 확장 방법:** `scripts/idol-seed.json`(WebSearch 검증 생일 큐레이션) 편집 후 `npm run seed:idols` 실행 → `scripts/seed-idols.mjs`가 manseryeok `calculateSaju`로 사주 계산·병합(self-check·idempotent). `src/lib/idols.test.ts`의 재생성 불변 테스트가 전 엔트리(old+new)를 manseryeok에 고정.

## 🧮 궁합 계산 로직 (설계 예정 — 다음 작업)

규칙 기반 점수(0-100) + fun 레이블. 명리학 기본 규칙:
- **오행 상생/상극** (Five Element 상생: 木→火→土→金→水→木 / 상극: 木剋土 등)
- **일간 합/충** (천간 합: 甲己, 乙庚 등 / 충)
- **지지 합/충/형** (삼합, 육합 / 충)
→ 이 규칙들을 점수와 fun 영문 레이블("Water × Fire: Steamy chemistry 🔥")로 매핑.
→ 짧은 리딩(2-3줄)만 LLM 생성.

## 🚀 빌드 로드맵 (MVP)

1. ✅ Next.js 보일러플레이트 + 의존성
2. ✅ 한지 라이트 테마 + Cosmic 다크 토글 (백의민족 피벗 사이클)
3. ✅ KST 출생시각 변환기 (랜딩 hero card)
4. ✅ **궁합 계산 엔진** (`src/lib/compatibility.ts`, 23 tests) — 한자 4기둥 2개 → 점수+레이블
5. **아이돌 DB 통합 + 검색·선택 UX** (DB: `data/ksaju-idol-db.json` 76명)
   - ✅ DB 연동 레이어 (`src/lib/idols.ts`, 18 tests) — 로드·검색·`compatForIdol` 래퍼, 엔진과 연결
   - ✅ 검색·선택 컴포넌트 (`src/components/idols/` IdolPicker+IdolCard, 8 tests, RTL+happy-dom) — onSelect까지. 페이지 연결·궁합결과는 다음 사이클
6. ✅ **사용자 사주 한자 변환 (manseryeok)** — `src/lib/saju.ts`(server-only) `birthToSaju`/`toCompatPillars` + `src/app/actions/saju.ts` `calcUserSaju` Server Action. BirthData→convertToKST→calculateSaju, 4기둥(시주 포함). 9 tests (RM/Jin known-answer = 아이돌 DB와 일치). 궁합 me 측 입력 공급
7. ✅ 공유 카드 컴포넌트 (한지 미감, 9:16, 이미지 익스포트) — 궁합용 `CompatShareCard`(360×640 @3x→1080×1920) 완료. 운세 카드는 다음 사이클(엔진 재사용). 상세 step 13
8. **결과 + 공유 흐름** (사주 중심 피벗 — 아래 방향 업데이트 참고)
   - ✅ '내 사주' 인페이지 결과 뷰 (`src/components/saju/` SajuResult+PillarsGrid+WuxingBalance, `src/lib/saju-display.ts`, 12 tests). 폼→`calcUserSaju`→4기둥·일간·오행밸런스·KST 뷰. KstResultModal 은퇴
   - ✅ 궁합 + 결과 모달 (`src/components/compat/` CompatibilitySection+CompatibilityModal, 3 tests). 사주 뷰 인라인 IdolPicker → `compatForIdol` → 점수·레이블·breakdown·양쪽 사주미니·ksaju.me 워터마크 모달. "Check another idol" 루프
   - ✅ 이미지 export/다운로드 (궁합 9:16 PNG, html-to-image) — step 13 완료. Share ✨ → Web Share(파일)/다운로드 폴백
9. 🔨 Vercel 배포 + ksaju.me 연결 — **런치 준비 완료(사이클 14)**: OG/Twitter 카드 + 코드생성 `opengraph-image.tsx`(next/og 1200×630) + `robots.ts`/`sitemap.ts` + 루트 metadata(`metadataBase`) + `_org` 잔재 제거. 배포 실행(push→Vercel import→DNS)은 `docs/deploy-runbook.md` 사용자 실행. spec/plan: `docs/superpowers/{specs,plans}/2026-06-05-launch-readiness*`

### 🔭 향후 계획 (2026-05-27 방향 확장 — 상세는 task-log.md "향후 계획")
10. ✅ **Fun 운세 리딩** — `src/lib/fortune.ts`(규칙엔진, 9 tests) `calcFortune(userSaju, luck)` → **Money/Love/Career/This Year** 4카드. 십신 lite 규칙(재성·관성 오행 개수 tier / 일간 천간 아키타입 / 일간 vs 세운 관계 + 월운 서브라인), LLM 미사용. 세운/월운은 `calcCurrentLuck` 서버액션(`saju.ts`의 `dateToLuck`, manseryeok 재사용·절기 정확). UI `src/components/fortune/`(FortuneSection+FortuneCard, 2 tests), SajuResult 오행↔궁합 사이 인라인. 공유는 **비활성 티저**(실제 이미지 export는 step 13). spec/plan: `docs/superpowers/{specs,plans}/2026-06-02-fun-fortune-reading*`
11. ✅ **멀티페이지 골격 + 내비** — 라우트 분리(`/` 내 사주, `/inyeon` 인연 'Coming soon' 플레이스홀더). 공유 chrome(한지·창살·ㅎ)+슬림 헤더(`src/components/layout/site-header.tsx`, 로고+네비+테마토글, `usePathname` 활성표시, 3 tests)를 루트 `layout.tsx`로 추출. 홈은 콘텐츠만. 두 라우트 static 빌드. 궁합 이전·일반 상대 궁합은 사이클 12. spec/plan: `docs/superpowers/{specs,plans}/2026-06-04-multipage-skeleton*`
12. ✅ **'인연' 페이지** — `/inyeon` 실제 구현(server wrapper `page.tsx` metadata 유지 + client `src/components/inyeon/inyeon-view.tsx`, 2 tests). (a) 기존 K-pop 최애 궁합을 홈→`/inyeon` 이동(홈 `SajuResult`는 인라인 궁합 제거, `/inyeon` CTA 링크로 교체), (b) 일반 상대 궁합 `src/components/compat/partner-compat-section.tsx`(이름 optional+생일→`calcUserSaju`→`calcCompatibility`). `CompatibilityModal` 범용화(`idol`→`other:{name,sub?,pillars}`), `src/lib/saju-storage.ts`(localStorage `ksaju:userSaju:v1`)로 홈↔인연 me 공유, `BirthForm` submit/submitting 라벨 props화. 두 라우트 static. spec/plan: `docs/superpowers/{specs,plans}/2026-06-04-inyeon-compatibility*`
13. ✅ **이미지 export 공통 기반** — 재사용 export 엔진(`src/lib/share-image.ts`: `nodeToPngBlob`/`canShareFiles`/`shareOrDownloadPng`, 7 tests · `src/hooks/use-share-image.ts`: `useShareImage`) + 궁합 전용 `CompatShareCard`(`src/components/compat/compat-share-card.tsx`, 9:16 360×640 @pixelRatio 3→1080×1920). `CompatibilityModal` 본문=축소 미리보기 카드(미리보기=export) + Share ✨ 버튼. 클라이언트 `html-to-image` 캡처(폰트 `document.fonts.ready` 대기) → Web Share API(파일)→`<a download>` 폴백(AbortError=정상). 전체 142 tests pass, tsc/eslint clean, `next build` static(`/`·`/inyeon` ○). **운세 공유는 비활성 티저 유지**(엔진 재사용은 다음 사이클). spec/plan: `docs/superpowers/{specs,plans}/2026-06-05-image-export*`
16. ✅ **궁합 카드 fun 리딩 (큐레이티드)** — 궁합 공유 카드에 개인화된 2-3줄 fun 영문 내러티브를 점수/레이블 아래 **감정 히어로**로 추가, 분석 breakdown 불릿은 카드에서 제거. **런타임 LLM 미사용** — 정적 `data/ksaju-readings.json`(25 오행쌍 + 3 점수티어)에서 `src/lib/reading.ts`의 `getReading(mePillars, otherPillars, score)`가 **내 일간 오행 × 상대 일간 오행 × 점수 티어**(high≥75/mid 50-74/low<50)로 결정적 선택(`fortune.ts` 패턴, 4 tests). `CompatShareCard`가 내부 직접 호출 → 아이돌·상대 둘 다 자동. 카피 28라인 사용자 리뷰 통과. 154 tests, static. spec/plan: `docs/superpowers/{specs,plans}/2026-06-05-fun-reading*`
17. ✅ **운세(fortune) 공유 카드 (9:16 PNG)** — '내 사주' 운세의 비활성 Share 티저 → 활성화. 전용 9:16 `src/components/fortune/fortune-share-card.tsx`(`FortuneShareCard`, 360×640 → pixelRatio 3 → 1080×1920)가 `calcFortune`을 내부 직접 호출 → 일간 히어로(한자+오행라벨+키워드) + 4운세(Money/Love/Career/This Year, 오행색 티어배지) + `ksaju.me`/`For entertainment 🌙`. `fortune-share-modal.tsx`(`FortuneShareModal`)는 본문=카드(미리보기=export) + `useShareImage` 캡처(사이클 13 엔진 재사용, 신규 export 코드 0). `fortune-section.tsx`가 Share 버튼 활성화 + 모달 + `card_shared {kind:"fortune"}` 분석. 157 tests, tsc/lint clean, static. spec/plan: `docs/superpowers/{specs,plans}/2026-06-06-fortune-share-card*`
18. ✅ **Trust 페이지 (About / FAQ / Terms)** — Privacy(사이클 15)에 이어 trust 세트 완성. 정적 server 컴포넌트 3개 신규(`src/app/{about,faq,terms}/page.tsx`, privacy 패턴 미러 — 한지 `<article>` + `metadata` export, 클라이언트 JS·분석 없음): `/about`=브랜드 보이스("KSaju is saju, but make it K."), `/faq`=8 Q&A, `/terms`=가벼운 디스클레이머(For entertainment). footer nav를 4링크(About·FAQ·Privacy·Terms, `flex-wrap`)로 확장 + `site-footer.test.tsx` smoke(TDD), sitemap 6 URL로 확장(누락됐던 `/privacy` 포함) + 테스트 6 URL 검증(TDD). 158 tests, tsc/lint clean, `next build` 6 라우트 static ○. spec/plan: `docs/superpowers/{specs,plans}/2026-06-08-trust-pages*`
19. ✅ **카드/아이돌 비주얼 폴리시** — 순수 프레젠테이션 폴리시 4종(새 의존성·데이터·로직 없음, 기존 오행 토큰 재사용). ① IdolCard 아바타 모노그램을 핑크→골드 고정 그라데이션 → 일간 오행 튼트(/15)+오행색 글자(`elementOf(idol.saju.dayMaster)`)로 — 사람마다 오행 색. ② 공유 카드(`CompatShareCard`) 미니사주 한자에 오행색+균일 간격(신규 `HanjaPillars`), 홈 `PillarsGrid` char 간격 정리. DRY를 위해 글자색 리터럴 맵 `ELEMENT_TEXT`를 `src/lib/saju-display.ts`에 추가해 두 곳이 공유. ③ IdolCard에 결합 `aria-label`("이름, 그룹") 추가(스크린리더 명확화). ④ `BirthForm` 출생시간 헬퍼 카피 친근화(한국어 전문용어 "12지지" 제거 + 선택·정확도 명확). TDD(idol-card 오행클래스+aria, compat-card 오행색, ELEMENT_TEXT). 162 tests, tsc/lint clean, static. spec/plan: `docs/superpowers/{specs,plans}/2026-06-08-visual-polish*`
20. ✅ **아이돌 DB 확장(보이그룹 배치)** — `data/ksaju-idol-db.json` 76→101명/14→19그룹(SEVENTEEN·NCT·ATEEZ·ZEROBASEONE·RIIZE 각 5명). 재사용 생성기 `scripts/seed-idols.mjs`(`npm run seed:idols`)가 큐레이트 `scripts/idol-seed.json`(WebSearch ≥2출처 검증 생일)을 manseryeok `calculateSaju`로 계산·병합(self-check·idempotent). 재생성 불변 테스트로 전 엔트리(old+new)를 manseryeok에 고정. `idols.ts`·UI 무변경. 164 tests, tsc/lint clean, static. spec/plan: `docs/superpowers/{specs,plans}/2026-06-08-idol-db-expansion*`
21. ✅ **`/inyeon` UX 폴리시** — 프레젠테이션 전용(새 의존성·데이터·분석·엔진 변경 0, 사이클 19 `ELEMENT_TEXT`·`saju-display` 재사용). ① 신규 `src/components/inyeon/saju-summary-bar.tsx`(`SajuSummaryBar`) = 오행색 3기둥 한자 + 일간 키워드 줄, `inyeon-view`에 추출·연결. ② `idol-picker.tsx`: 그룹 알파벳 정렬(모듈 `SORTED_GROUPS`) · 검색 `autoFocus`+힌트 줄 · 멤버수 알약 배지 · 첫 그룹(aespa) 기본 펼침. ③ 양 compat 섹션(`compatibility-section`·`partner-compat-section`)에 모달 닫은 뒤 "View … result again ✨" 재오픈 버튼(기존 state 재사용, 새 state 0). TDD(summary-bar 키워드/오행색, 픽커 기본펼침·정렬·힌트, 양쪽 재오픈). 169 tests, tsc clean, lint 2 기존경고만, `/`·`/inyeon` static. spec/plan: `docs/superpowers/{specs,plans}/2026-06-08-inyeon-ux*`
22. ✅ **공유 카드 유입 마그넷 (브랜디드 QR 푸터)** — 공유된 카드가 곧 유입 깔때기라는 전제에서, 두 공유 카드(궁합·운세) 하단을 **낙관-중앙 브랜디드 QR + "Make yours →" CTA** 공통 푸터로 교체. ① 1회 생성기 `scripts/gen-qr.mjs`(`npm run gen:qr`, `seed-idols` 패턴)가 `qrcode`(레벨 H)+`sharp`로 사용자 낙관(사주 도장, `scripts/assets/stamp-saju.png`)을 중앙 합성 → `public/ksaju-qr.png` 커밋. `qrcode`·`sharp`는 **devDependency**, 런타임·빌드는 커밋된 PNG만 참조(런타임 의존성 0). ② 신규 공통 `src/components/share/share-card-footer.tsx`(`ShareCardFooter`, propless)가 QR+CTA+디스클레이머 렌더 → `CompatShareCard`·`FortuneShareCard` 둘 다 사용(DRY). ③ 두 공유 모달 캡션에 "make yours at ksaju.me" 훅. ④ 루트 잔재 정리(.gitignore + 임시 json 제거). QR 디코드 검증 = `https://ksaju.me`. TDD(footer). 170 tests, tsc clean, lint 2 기존경고만, 빌드 static. spec/plan: `docs/superpowers/{specs,plans}/2026-06-09-share-magnet-qr*`
23. ✅ **아이돌 DB 2차 확장** — `data/ksaju-idol-db.json` 101→124명/19→24그룹(EXO·SHINee·MAMAMOO·GOT7·NMIXX 각 5명). `npm run seed:idols` 워크플로우 재사용(WebSearch 검증 생일). `idols.ts`·UI 무변경.
24. ✅ **멀티-싱크 Analytics** — `track()` 1회 호출로 PostHog·Vercel Analytics·Supabase INSERT 3개 싱크 동시 발송(각각 독립 try-catch). `src/lib/supabase-client.ts` 신규(브라우저 싱글톤). `analytics_events` 테이블 + RLS anon insert. 신규 이벤트 5종(`birth_submitted`·`idol_selected`·`card_generated`·`share_clicked {kind}`·`another_idol_clicked`). `onShared` prop 전면 제거. 177 tests. spec/plan: `docs/superpowers/{specs,plans}/2026-06-10-multi-sink-analytics*`
25. ✅ **오늘의 운세 (Daily Fortune)** — `SajuResult` 최상단에 일간 × 오늘 일주 기반 1문장 개인 운세 카드 + 9:16 PNG 공유. API route `src/app/api/daily-fortune/route.ts`(KST → `birthToSaju` 오늘 일주 → `stemRelation` → Supabase 캐시 → OpenRouter `anthropic/claude-haiku-4-5-20251001`, 정적 FALLBACK). `DailyFortuneShareCard`+`DailyFortuneShareModal`(사이클 13 `useShareImage` 재사용). `share_clicked {kind:"daily_fortune"}`. 환경변수: `OPENROUTER_API_KEY`. 192 tests, tsc/lint clean, static. spec/plan: `docs/superpowers/{specs,plans}/2026-06-11-daily-fortune*`
26. ✅ **타로 — 오늘의 카드 (Tarot Card of the Day)** — Daily Fortune 미러. `/tarot` 라우트에서 사주 기반 결정적 카드 1장 → 일간 개인화 fun 리딩 → 9:16 PNG 공유. 카드 데이터 `data/ksaju-tarot.json`(78장, `scripts/seed-tarot.mjs`가 `docs/tarot-cards.csv`에서 생성, element는 suit 파생·major→null). 드로우 `src/lib/tarot.ts`(`drawDailyCard`=FNV-1a(4기둥+KST날짜)%78 결정적, 업라이트 전용, 8 tests). 리딩 API `src/app/api/tarot-reading/route.ts`(Supabase `tarot_readings` 캐시 `date,card_id,day_master,locale` → OpenRouter `claude-haiku-4-5` theme/keywords 그라운딩 → fallback). UI `src/components/tarot/`(TarotView 사주게이트 + TarotDraw reveal + TarotShareCard/Modal). 색 액센트=읽는 사람 일간 오행. SiteHeader Tarot 네비 + `Tarot` 메시지 네임스페이스(4언어). 사이클 13 `useShareImage`·22 `ShareCardFooter` 재사용, 새 npm 패키지 0. `share_clicked {kind:"tarot"}`. 252 tests, tsc clean, build OK. **배포 TODO:** `tarot_readings` DDL 실행(`docs/supabase-migration.sql`). spec/plan: `docs/superpowers/{specs,plans}/2026-06-17-tarot*`

27. ✅ **타로 카드 해설 콘텐츠 (`/cards`)** — AdSense 재승인(텍스트 콘텐츠 축적) · "tarot card meaning" SEO 유입 · Ko-fi 덱 판매 연결용 정적 해설 시스템. `/cards` 허브(수트별 그리드) + `/cards/[slug]` 상세를 **4개 로케일 전부**에 발행 — 메이저 아르카나 22장 × en/ko/ja/zh-TW = **88 페이지**, 본문은 `data/card-guides/{en,ko,ja,zh-TW}.json`. 핵심 장치는 **발행 게이트** `src/lib/card-guides.ts`의 `publishedSlugs()`(4개 로케일 파일 슬러그 교집합)로, `generateStaticParams`·허브 그리드·관련 카드·sitemap의 **단일 소스** — 번역이 하나라도 빠진 카드는 어디에도 노출되지 않는다. 스키마: `title`/`summary`/`meaning`/`symbols`/`upright`/`reversed`/`love`/`work` + **`sajuLens`**(경쟁 해설과의 차별점). 초안은 2단계 생성기 `scripts/draft-card-guides.mjs`(`npm run draft:cards`) — 영어 원본 생성 → 검수본에서 번역, 멱등·카드별 저장·검증 후 기록, 상징은 `docs/tarot-cards.csv`의 `card_prompt`로 그라운딩, ja/zh-TW 한글 유출은 정규식 가드로 기계 차단. SEO: 페이지별 title/description/OG + canonical·hreflang 4언어 + JSON-LD(`Article`+`BreadcrumbList`), sitemap 32→**120 URL**(누락돼 있던 `/tarot` 수정 포함). CTA 2종(`/tarot`, ko-fi)은 유일한 클라이언트 컴포넌트 `src/components/cards/card-cta.tsx` + `card_cta_clicked` 이벤트. **런타임 LLM·신규 의존성·신규 env 0.** 327 tests, tsc clean(루트 tsconfig에서 `apps-in-toss` 제외 — Vercel 타입체크 실패 수정), **프로덕션 배포 완료**. spec/plan: `docs/superpowers/{specs,plans}/2026-09-04-card-guides*`

## 📣 마케팅 (병행)

- IG + TikTok 듀얼 에이스, faceless 보이스오버 콘텐츠
- 콘텐츠 = 앱 화면 녹화 ("I checked my saju compatibility with my bias")
- n8n 자동화 파이프라인 (콘텐츠 준비 → 이미지 → 게시 → 추적)
- 출시 6-8주 전부터 팬덤 빌딩, 웨이트리스트
- **분석(사이클 15):** PostHog cookieless·익명. 퍼널(`$pageview→saju_calculated→idol_picked→compat_revealed→card_shared`) + age_bucket·국가(GeoIP). 자체 대시보드/로그인 미구축 — PostHog 호스티드 대시보드 사용. `NEXT_PUBLIC_POSTHOG_KEY` env로 활성화(없으면 no-op). 키없이 동작.

## 💰 목표 / 성공 기준

- **목표: 월 $100 + "내가 처음 만든 것으로 돈을 벌었다"는 성취**
- 수익원: 무료(광고) + 소액 IAP(깊은 궁합) + 사주 K-pop 굿즈(POD, 나중)
- 시장: 영어 사주 시장은 리더도 소규모(~수백 고객) = 지배자 없는 열린 시장

## 🧑 개발자 컨텍스트

- 1인 개발 (45세 IT 인프라 엔지니어, 한국), 주 10-15시간, 예산 $500
- n8n 자동화·콘텐츠 제작 경험 보유
- 영어는 초급(셰도잉 학습 중) → 영어 콘텐츠는 직접 작성, AI는 아이디어·번역 보조
- 톤 선호: 정중하면서 친근

## ⚠️ 주의사항

- 아이돌 이름·생일은 공개 정보로 사용(궁합 식별용). 공식 사진·로고 사용 금지. "For entertainment 🌙" 디스클레이머.
- 타겟에 10대 포함 → 콘텐츠·톤은 밝고 건전하게. 팬덤 "shipping"의 가벼운 재미 수준. 로맨틱 진지 X.

## English 2027 web report beta

The web keeps the free, guest-first experience. The English 2027 digital report is a specific exception to the old web-wide paid-report restriction: public sample, free personalized January–March, and optional USD checkout for April–December and the PDF. See `docs/web-2027-report.md`. No Toss sign-up, purchase gating, or inputs are shared between the web and mini-app. Production payment remains off until the documented approval and setup are complete.
