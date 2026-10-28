# 프론트엔드 통합 디자인 시스템 설계

작성일: 2026-10-22 · 경로 정리: 2026-10-28 · 상태: 설계안 v0.2, 실제 서비스 적용 전

이 폴더는 디자인의 값·컴포넌트 계약·시각 기준을 담당한다. 시작 방법은 [루트 안내](../README.md)를 따른다. 아래 로컬 명령은 저장소 루트에서 실행한다.

여러 React 프로젝트가 같은 토큰 계약과 컴포넌트 동작을 공유하면서, 각 서비스의 시각적 성격을 유지하도록 설계한다. 통합 범위는 토큰 이름, 접근성, 컴포넌트 API, 사용 규칙과 변경 절차다. 브랜드 색상, 화면 구성, 문구와 업무 로직은 서비스 맥락에 맞춰 선택한다.

현재 산출물은 이 설계서, 참조 토큰 CSS, 디자인 하네스, 비교 화면 템플릿과 로컬 검사·생성 도구다. CSS와 비교 화면은 계약을 확인하기 위한 참조 구현이다. React 컴포넌트, Storybook, 패키지 빌드, CI, Figma 라이브러리는 아직 구현하지 않았다. 문서에 나오는 패키지명과 파일 트리는 구현 시 사용할 제안이다.

참조 CSS와 비교 화면에서 확인한 내용 및 남은 검증은 [검증 기록](system/VERIFICATION.md)에 정리했다.

에이전트는 [AGENTS.md](../AGENTS.md)에서 시작하고, [디자인 하네스](harness/README.md)의 규칙과 절차를 따른다. 사용자가 명시한 아이콘 없는 제품 UI를 고정 조건으로 적용한다. 디자인 품질은 실제 콘텐츠·상태·사용 결과로 검토한다.

## 1. 전제와 성공 기준

- 첫 구현 대상은 React 19 계열의 웹 프로젝트다. Next.js App Router와 Vite 소비 앱을 각각 검증한 뒤 지원 범위를 명시한다.
- CSS 토큰은 React에 의존하지 않는다. 다른 프레임워크는 토큰을 재사용할 수 있지만 컴포넌트 호환성을 보장하지 않는다.
- 첫 실제 적용 서비스와 브랜드는 아직 정해지지 않았다. `ink`와 `forest`는 구조를 확인하기 위한 임시 브랜드이며 최종 디자인 승인이 아니다.
- 특정 화면 수나 팀 인원 대신, 반복되는 디자인 결정과 실제 소비 앱의 필요를 기준으로 범위를 늘린다.

첫 적용 완료 기준:

1. 실제 콘텐츠를 넣은 목록과 입력 화면에서 공통 컴포넌트를 사용한다.
2. 기존 화면에 흩어진 동일 역할의 값이 토큰으로 연결된다.
3. 키보드만으로 입력·검증·대화상자 열기와 닫기를 완료한다.
4. 긴 한국어, 오류, 빈 상태, 로딩과 모바일 화면을 확인한다.
5. 다른 소비 앱에서도 앱 전용 코드를 가져오지 않고 사용할 수 있다.

## 2. 시각적 방향을 정하는 방법

컴포넌트 구현 전에 다음 항목을 한 장으로 정리하고, 같은 실제 콘텐츠를 넣은 시안 두 개를 비교한다. 예시 콘텐츠를 실제 사용 데이터나 성과로 표현하지 않는다.

| 결정 | 처음 검토할 기준 | 화면에서 확인할 것 |
|---|---|---|
| 정보 밀도 | 비교·관리 화면은 행, 읽는 화면은 문단과 여백 | 스캔 순서, 긴 제목, 모바일 재배치 |
| 타이포그래피 | 본문 16px를 출발점으로 크기·굵기·행간을 역할별로 지정 | 한국어 줄바꿈, 숫자 정렬, 200% 확대 |
| 강조 | 주요 행동, 선택, 상태에 목적별 강조를 배정 | 한 화면의 행동 우선순위 |
| 경계 | 반복 기록은 행과 구분선, 독립 항목은 필요할 때 표면으로 묶음 | 카드가 없어도 정보 관계가 읽히는가 |
| 개성 | 제목 비례, 숫자, 사진 등 반복 노출되는 요소 한두 개에 집중 | 서비스의 내용과 어울리는가 |
| 모션 | 상태 전환과 작업 결과를 이해시키는 곳에 사용 | reduced-motion, 진행 중 중복 입력 |

그라데이션, 큰 모서리, 중앙 정렬, 카드, 특정 폰트를 일괄 금지하지 않는다. 도입 이유와 적용 조건을 설명하고 대표 화면에서 검증한다. 기본 UI의 색만 바꾸고 브랜드 설계를 완료했다고 판단하지 않는다.

### 2.1 아이콘을 사용하지 않는 계약

아이콘, 이모지, 픽토그램, 아이콘 폰트와 장식용 기호는 제품 UI에 넣지 않는다. SVG·이미지·CSS 도형으로 동작 아이콘을 우회 제작하지 않는다. 닫기·추가·검색·이동·선택·로딩·오류는 보이는 글자로 표현한다. 장식용 행 번호나 배지로 빈자리를 채우지 않는다.

아이콘 버튼과 아이콘 슬롯은 제공하지 않는다. 체크박스의 native 의미·키보드·폼 값은 유지하고 보이는 상태는 글자로 표현한다. 상세한 금지·대체·접근성 기준은 [작업 규칙](harness/rules.md)과 [시각·상호작용 기준](harness/design.md)에 둔다.

## 3. 계층과 의존성

```text
Foundations: 토큰 계약, 타이포그래피, 포커스, 모션, 콘텐츠 원칙
    ↓
Primitives: native HTML + 필요한 Radix Primitives
    ↓
Components: Button, TextField, Dialog 등 공통 UI
    ↓
Patterns: 입력·검증, 목록·필터, 빈 상태 등 작업 흐름 가이드
    ↓
Products: 인증, 서버 통신, 권한, 라우팅, 서비스 데이터
```

상위 계층은 하위 계층을 사용한다. 공통 UI가 소비 앱을 import하지 않는다. 패턴은 우선 문서와 예제로 관리하며 재사용 근거가 확인될 때 코드로 추출한다.

| 공통 시스템이 담당 | 소비 앱이 담당 |
|---|---|
| 버튼 상태와 클릭 계약 | 저장 API 호출, 재시도 정책 |
| 입력 레이블·설명·오류의 연결 | 이메일 유효성, 서버 오류의 필드 매핑 |
| Dialog의 포커스와 키보드 동작 | 삭제 권한, 미저장 내용의 확인 |
| Badge의 시각적 상태 표현 | 업무 상태 → tone 변환 |
| 레이아웃·오류 표시 패턴 가이드 | 로그인 폼, 결제 화면, 점수판, 상품 카드 |

네트워크 라이브러리, 전역 상태, 인증 SDK, Next.js 라우터, 특정 폼 라이브러리를 공통 컴포넌트의 필수 의존성으로 넣지 않는다. rich text 렌더링과 파일 업로드 정책도 앱에서 다룬다.

## 4. 권장 기술과 선택 이유

| 역할 | 선택 | 이유와 제약 |
|---|---|---|
| 컴포넌트 | React + TypeScript | 공개 props와 DOM ref 계약을 명확하게 표현 |
| 토큰 | CSS custom properties | 실행 시 테마 변경, 프레임워크 독립 |
| 스타일 | CSS Modules | 컴포넌트 스타일 범위 제한, 앱 CSS와 충돌 축소 |
| 상호작용 | native HTML 우선, Dialog 등에 Radix Primitives | 포커스·키보드 동작을 검증된 기반 위에 구성 |
| 문서와 상태 | Storybook | 상태별 예제, 사용 조건, 소비 화면 패턴을 함께 관리 |
| 검증 | Storybook의 interaction·a11y 검사 + 브라우저 확인 | 동작과 DOM 검사에 시각·키보드 검증을 보완 |
| 배포 | 초기 저장소 내부 모듈 → 필요 시 workspace 패키지 | 실제 재사용 전에 빌드·배포 운영을 늘리지 않음 |

기존 앱이 Tailwind를 사용하면 앱에서 계속 사용할 수 있다. 라이브러리는 소비 앱의 Tailwind 스캔 설정이나 유틸리티 생성에 의존하지 않는 CSS를 배포한다. shadcn/ui의 API와 합성 방식은 참고할 수 있으며 외부 예시를 들여올 때 라이선스와 동작을 확인한다.

정확한 의존성 버전은 구현 착수 시 공식 지원 조합을 확인해 lockfile로 고정한다. 최신 버전이라는 이유만으로 호환성을 선언하지 않는다.

## 5. 토큰 계약

### 5.1 이름과 계층

CSS 접두사는 `--ds-`다. 첫 버전은 원시 값과 의미 토큰을 사용한다. 특정 컴포넌트만 따로 바꿀 필요가 확인되면 컴포넌트 토큰을 추가한다.

```text
--ds-p-ink-700              원시 값: #253b52
--ds-color-action-primary  의미: 주요 행동의 배경
--ds-button-bg             선택적 확장: 버튼만 별도 조정할 때 도입
```

앱 화면과 컴포넌트는 의미 토큰을 우선 사용한다. `--ds-p-*`는 테마를 구성하는 곳에서 참조한다. 원시 값이 같아도 브랜드·성공·오류의 역할은 별도로 유지한다.

### 5.2 필수 의미 토큰

| 그룹 | 공개 이름 (`--ds-` 뒤) | 계약 |
|---|---|---|
| 표면 | `color-surface-canvas`, `color-surface-default`, `color-surface-muted`, `color-surface-hover` | 페이지, 내용 표면, 보조 영역, hover |
| 텍스트 | `color-text-primary`, `color-text-secondary`, `color-text-disabled` | 기본, 보조, 비활성 |
| 행동 | `color-action-primary`, `color-action-primary-hover`, `color-action-on-primary` | 주요 배경과 그 위의 글자 쌍 |
| 선택 | `color-selected-bg`, `color-selected-text` | 선택한 항목의 배경과 글자 쌍 |
| 경계 | `color-border-subtle`, `color-border-control`, `color-focus` | 장식 구분, 컨트롤 식별, 포커스 |
| 상태 | `color-{success,warning,danger,info}-{bg,text}` | 상태별 배경과 글자 쌍 |
| 오류 행동 | `color-action-danger`, `color-action-danger-hover`, `color-action-on-danger` | 파괴적 행동의 배경과 글자 쌍 |
| 형태 | `radius-control`, `radius-surface`, `radius-pill` | 입력·버튼, 독립 표면, 상태 표시 |
| 공간 | `space-1` ~ `space-8`, `space-10`, `space-12`, `space-16` | 4px를 출발점으로 하는 간격 척도 |
| 타이포 | `font-body`, `font-mono`, `text-caption`, `text-body-sm`, `text-body`, `text-title`, `text-display`, `leading-body`, `leading-title` | 글꼴·크기·행간 |
| 동작 | `duration-fast`, `duration-normal`, `ease-standard` | 상태 변경 애니메이션 |
| 레이어 | `z-menu`, `z-overlay`, `z-dialog`, `z-toast` | 포털 레이어 순서. stacking context까지 자동 해결하지는 않음 |

단위가 있는 크기는 `rem`을 기본으로 하고 테두리는 `px`을 사용한다. 사용자 기본 글자 크기 16px일 때 caption 12px, 보조 14px, 본문 16px, 제목 24px, display 32px를 출발점으로 한다. 작은 caption에 필수 설명이나 주요 입력 내용을 넣지 않는다.

### 5.3 테마와 브랜드

세 축을 구분한다.

- `theme`: `light | dark | system` — 환경에 따른 표면·글자·상태 값.
- `brand`: `ink | forest` — 임시 브랜드의 행동색·선택색·형태. 실제 서비스에 맞춰 교체.
- `pattern`: 작업 중심 / 읽기 중심 — 화면 구성 방식. 토큰을 바꾸는 것만으로 레이아웃을 자동 전환하지 않는다.

```html
<html lang="ko" data-ds-root data-theme="system" data-brand="ink">
```

참조 CSS는 테마 속성이 없으면 light를 사용한다. `system`이면 media query로 OS 모드를 따르며 초기 화면을 그리기 위해 JavaScript가 필요하지 않다. 저장된 사용자 선택을 적용하려면 서버에서 검증한 cookie로 속성을 출력하는 방법을 우선한다. 클라이언트 저장소를 사용할 경우 초기화·CSP·저장소 예외·hydration 전략을 별도 검증한다.

브랜드와 테마 속성은 같은 테마 루트에 둔다. 중첩 테마는 `data-ds-root`를 다시 지정해 파생 토큰이 그 루트에서 계산되게 한다. 첫 React 구현에서는 문서 전체 루트를 우선 지원하고, 중첩 provider 지원은 포털까지 검증한 뒤 공개한다.

Dialog와 메뉴의 포털은 루트 테마를 상속하는 컨테이너에 둔다. 중첩 테마를 지원한다면 포털 컨테이너에도 해당 테마 루트와 속성을 복사한다. 앱 내부 루트에만 테마를 주고 body에 포털을 띄우는 누락을 테스트한다.

### 5.4 토큰 원본과 도구 확장

초기 실제 값의 원본은 하나의 CSS 토큰 파일이다. 참조 CSS의 샘플을 확정할 때 해당 파일을 패키지 소스로 승격한다. 같은 값을 JSON과 TypeScript에서 수동으로 이중 관리하지 않는다.

여러 출력 형식이 필요해지면 DTCG 형식의 JSON을 원본으로 옮기고 CSS 등을 생성한다. 이때 `$type`, `$value`, 별칭의 해석과 단위 변환을 검증한다. Figma와 코드는 토큰 ID를 대응시키고 변경 담당자와 반영 절차를 문서화한다. 자동 양방향 동기화를 전제로 하지 않는다.

## 6. 첫 컴포넌트 8개

| 컴포넌트 | 공개 API의 핵심 | 반드시 확인할 상태 |
|---|---|---|
| `Button` | `variant`, `tone`, `size`, `loading`, native button props | focus, disabled, pending, 긴 문구 |
| `TextLink` | `href`, 보이는 텍스트, native anchor props | focus, 밑줄, 긴 문구, 목적지 |
| `TextField` | `label`, `description`, `error`, native input props | 오류 연결, autofill, 긴 레이블 |
| `Textarea` | `label`, `description`, `error`, native textarea props | 여러 줄, resize, 오류 |
| `Checkbox` | `label`, `description`, `error`, native input props | Space, checked, disabled, 선택 상태 텍스트 |
| `Badge` | `tone`, `children` | 색 없이도 상태를 이해하는 문구 |
| `Alert` | `tone`, `title`, `children` | 정적 안내와 동적 오류의 알림 차이 |
| `Dialog` | `Root`, `Trigger`, `Content`, `Title`, `Description`, `Close` | focus, Esc, return focus, 긴 내용 |

초기 native select가 요구를 충족하면 그대로 사용한다. 복잡한 Select·Combobox·DatePicker, DataTable 엔진, 차트, Toast 시스템은 소비 화면의 필요를 확인한 다음 단계로 둔다. Card를 모든 화면의 기본 컨테이너로 강제하지 않는다.

### 6.1 Button 계약

```ts
type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonTone = 'neutral' | 'danger';
type ControlSize = 'sm' | 'md' | 'lg';

type ButtonAppearance =
  | { variant?: 'primary' | 'ghost'; tone?: ButtonTone }
  | { variant: 'secondary'; tone?: 'neutral' };

type ButtonProps = Omit<
  React.ComponentPropsWithRef<'button'>,
  'children' | 'dangerouslySetInnerHTML'
> & ButtonAppearance & {
  children: string;
  size?: ControlSize;
  loading?: boolean;
  loadingLabel?: string;
};
```

- 기본값은 `variant=primary`, `tone=neutral`, `size=md`, `type=button`이다.
- `size`의 출발점은 최소 높이 36 / 40 / 48px이다. 고정 높이로 긴 문구를 자르지 않는다. coarse pointer에서는 44px 이상을 적용한다.
- 초기 지원 조합은 primary의 neutral·danger, secondary의 neutral, ghost의 neutral·danger다. 타입으로 조합을 제한하고 조합별 스타일을 문서화한다.
- `disabled`는 native disabled를 사용한다. `loading`은 `aria-busy`와 `aria-disabled`로 표시하고 초점을 유지하면서 클릭의 기본 행동과 콜백 실행을 차단한다. 폼의 submit 핸들러도 pending을 확인해 Enter 등 다른 제출 경로를 막는다.
- 로딩은 `저장 중`처럼 글자로 표현하고 스피너를 사용하지 않는다. `loadingLabel`을 받을 수 있으며 변경 전후 문구가 잘리지 않게 공간을 확보한다. 작업 결과는 인접 상태 영역으로 안내한다.
- 이동은 `<a>`를 사용한다. 초기에는 `asChild`나 임의 `as` prop을 공개하지 않아 링크·버튼의 속성과 disabled 의미가 섞이지 않게 한다.
- native props, ref, `aria-*`, `data-*`를 전달한다. `loading`, `tone` 같은 자체 props는 DOM으로 흘리지 않는다.
- `className`은 배치와 명시적 확장 지점에 사용한다. 의미를 바꾸는 예외는 새 토큰 또는 variant를 검토한다.
- 아이콘 prop·슬롯을 제공하지 않고 children은 보이는 텍스트로 제한한다. 다른 UI의 children·slot에서도 금지 표현을 넣지 않도록 정적 검사와 실제 DOM 검토를 함께 수행한다.

TextLink는 native anchor를 기반으로 보이는 텍스트와 밑줄을 제공한다. 초기 API에 disabled 링크나 아이콘 슬롯은 없다. 링크가 유효하지 않을 때 앱이 상태 설명을 제공하고, 버튼 역할로 대신 이동시키지 않는다. Next.js 등의 라우터 어댑터는 소비 앱에서 제공한다.

### 6.2 입력 계약

```tsx
<TextField
  name="email"
  type="email"
  autoComplete="email"
  label="이메일"
  description="안내를 받을 주소를 입력해 주세요."
  error={errors.email}
  value={email}
  onChange={(event) => setEmail(event.target.value)}
/>
```

- `label`은 필수이며 기본은 보이는 레이블이다. placeholder를 레이블 대신 쓰지 않는다.
- id를 받거나 안정적으로 생성해 label, 설명과 오류를 연결한다. `aria-describedby`는 외부 ID와 내부 설명·오류 ID를 함께 유지한다.
- 오류가 있을 때 `aria-invalid=true`를 설정하고 색과 오류 문구를 함께 제공한다. 앱은 서버 오류를 사용자 언어로 변환한다.
- controlled와 uncontrolled를 모두 제공하되 `value`와 `defaultValue`를 함께 사용하지 않는다. disabled와 readOnly의 동작을 구분한다.
- 모든 필드 오류에 매 렌더마다 `role=alert`를 붙이지 않는다. 제출 시 오류 요약, 첫 오류로 이동, 필요한 live region을 폼 패턴으로 관리한다.
- 입력 중 값을 강제로 재포맷하거나 커서를 이동하지 않는다. 한국어 IME 조합 중 Enter 제출·자동완성을 앱 패턴에서 검증한다.
- 체크박스는 native input과 연결된 보이는 텍스트 컨트롤을 사용한다. 체크 그림은 표시하지 않으며 선택 상태를 별도 글자로 알린다. input에 aria-hidden을 붙이거나 display:none으로 숨기지 않는다. 초점 표시는 보이는 레이블에 유지한다.
- 첫 Checkbox는 선택·선택 안 됨 두 상태를 지원한다. 부분 선택은 전체 선택 패턴의 필요가 확인될 때 별도 API와 문구를 정의한다. 비활성은 native disabled와 연결된 상태·사유 문구를 제공하고 색상으로만 구분하지 않는다.
- 입력이 만드는 브라우저별 기본 장식까지 목표 브라우저에서 확인한 후 지원 type을 확정한다. 보안·자동완성 등 브라우저 자체 UI를 앱 디자인에 포함해 통제할 수 있다고 보장하지 않는다.

### 6.3 Dialog 계약

- Radix 기반 합성 API를 사용하고 제목을 필수로 제공한다.
- 열 때 적절한 내부 요소로 초점을 이동하고, Tab을 내부에 유지하며 닫으면 실행 지점으로 복귀한다. 실행 지점이 사라지면 앱이 다음 초점을 지정한다.
- 기본은 Esc와 보이는 `닫기` 텍스트 버튼을 제공한다. 닫기 기호를 사용하지 않는다. 미저장 확인은 앱이 controlled 상태로 처리하고 탈출 경로를 유지한다.
- 삭제 같은 되돌리기 어려운 확인은 AlertDialog 패턴을 검토하며 덜 파괴적인 동작에 초기 초점을 둔다.
- 모바일 키보드, 화면 높이보다 긴 내용, 페이지 스크롤 잠금과 포털 테마를 검증한다.

### 6.4 안내와 상태 계약

Badge는 문구로 상태를 표현하고 기본적으로 live region을 만들지 않는다. Alert는 제목과 설명을 제공하며 정적 안내는 자동으로 읽게 하지 않는다. 동적으로 발생한 오류나 결과는 앱이 중요도와 시점에 맞춰 polite 또는 assertive 알림을 선택한다. 화면에 같은 메시지를 여러 live region으로 반복하지 않는다. 안내 안에 행동이 필요하면 보이는 텍스트 버튼·링크를 사용한다.

## 7. 접근성과 반응형 기준

프로젝트 목표는 WCAG 2.2 AA다. 다음 항목을 점검한다고 전체 적합성이 자동 증명되지는 않는다.

- 일반 텍스트는 배경과 4.5:1 이상, 큰 텍스트는 3:1 이상을 확인한다.
- 입력 경계 등 식별에 필요한 UI 표시는 인접 색과 3:1 이상을 확인한다. 장식 구분선과 컨트롤 경계를 구별한다.
- 이 시스템의 터치 목표는 44×44px 이상이다. WCAG 2.2 AA의 최소 타깃 기준은 예외를 포함하는 24×24 CSS px이며, 44px은 더 넉넉하게 잡은 자체 기준이다.
- 모든 조작에 보이는 포커스를 제공한다. 포커스 outline을 무조건 제거하지 않는다.
- 상태는 색과 문구로 함께 전달한다. disabled의 opacity를 일괄 낮춰 전체 내용이 읽히지 않게 만들지 않는다.
- 320 CSS px, 200% 확대와 400% reflow를 확인한다. 표처럼 2차원 구조가 필요한 경우를 제외하고 페이지 전체 가로 스크롤이 생기지 않게 한다.
- breakpoint는 콘텐츠가 깨지는 지점으로 정한다. 참조 출발점은 640 / 960 / 1280px이며 CSS media query에 일반 custom property를 직접 넣지 않는다.
- hover 전용 기능을 만들지 않고 `prefers-reduced-motion`과 forced-colors를 확인한다.
- 날짜·시간·숫자 형식은 앱의 locale 정책을 사용한다. 목록에서 비교하는 숫자는 tabular-nums를 검토한다.

## 8. 패턴과 콘텐츠

| 패턴 | 공통 가이드 | 앱별 결정 |
|---|---|---|
| 입력과 제출 | 레이블, 오류 연결, pending, 성공·실패 안내 | 검증 규칙, API, 이동 경로 |
| 목록과 필터 | 필터 결과·초기 상태·필터 후 빈 상태 구분 | 정렬 키, 페이지네이션, URL 상태 |
| 상세와 편집 | 읽기/편집 구분, 취소와 저장 위치 | 권한, 미저장 확인, 충돌 해결 |
| 비동기 상태 | 최초 로딩, 갱신, 빈 상태, 오류 구분 | 캐시, 재시도, optimistic update |
| 삭제 확인 | 결과 설명, 대상 식별, 취소 경로 | 복구 가능성, 보관 정책 |

버튼 문구는 `확인`보다 `변경 사항 저장`, `선택한 항목 삭제`처럼 결과가 드러나게 쓴다. 오류는 문제와 사용자가 할 일을 구체적으로 설명한다. 원인이나 해결책을 모를 때 단정하지 않는다. 화면에 API명, 내부 상태 enum, 스택 트레이스를 그대로 노출하지 않는다.

## 9. 저장소와 배포 경계

### 9.1 첫 실제 앱에서의 구조 제안

```text
src/system/
  tokens/tokens.css
  components/Button/
  components/TextField/
  components/Dialog/
  patterns/                 # 소비 예제 또는 가이드
  index.ts
```

첫 소비 앱이 결정되기 전인 현재 저장소에는 문서와 참조 CSS만 둔다. 구현을 시작하면 실제 소비 앱과 함께 검증할 수 있는 playground를 먼저 마련한다.

### 9.2 별도 앱에서도 사용할 때의 구조 제안

```text
packages/
  tokens/src/tokens.css     # 제안 이름: @workspace/tokens
  react/src/               # 제안 이름: @workspace/react
apps/
  storybook/
  smoke-vite/
  smoke-next/
```

- 토큰은 별도 CSS export, 컴포넌트는 ESM + 선언 파일 + 생성 CSS를 배포한다.
- React와 React DOM은 peer dependency로 두고 라이브러리 번들에서 외부화한다.
- CSS는 side effect로 유지하고 문서화한 순서로 import한다. 앱 전체를 건드리는 reset은 자동 적용하지 않는다.
- `.ds-*` 또는 CSS Modules를 사용하고 global `button`, `input`, `h1` 선택자로 소비 앱을 덮어쓰지 않는다.
- interactive 모듈에 client 경계를 두고 루트 barrel 전체에 무조건 `'use client'`를 붙이지 않는다. subpath export와 `'use client'` 보존을 실제 빌드 산출물로 확인한다.
- Server Component에서 전달하는 props는 React의 직렬화 규칙을 따른다. 이벤트 핸들러를 서버에서 넘길 수 있다고 가정하지 않는다.
- SSR 렌더 중 `window`, `document`, localStorage를 읽지 않는다. import 시점에도 DOM에 접근하지 않는다.
- `npm pack` 결과를 설치해 CSS 누락, peer dependency 중복, export 경로, hydration 오류를 검증한다. 로컬 소스 import 성공만으로 배포 검증을 끝내지 않는다.

## 10. 문서와 검증

컴포넌트 문서는 목적, 쓰는 경우, 피할 경우, API, 상태, 접근성, 실제 화면 예제와 변경 이력을 포함한다.

검증은 서로 다른 실패를 찾도록 구성한다.

| 검증 | 잡을 문제 | 통과 기준 |
|---|---|---|
| 토큰 계약 | 누락 참조, 의미 토큰 누락, 모드별 대비 | 모든 지원 브랜드×모드에서 계약과 핵심 대비 통과 |
| 타입과 빌드 | props·ref 계약, 산출물 누락 | 선언 파일과 소비 예제 빌드 성공 |
| interaction | 중복 클릭, 폼 제출, 오류 연결, focus 복귀 | 사용자가 실행하는 흐름이 기대대로 동작 |
| 자동 접근성 | 접근 가능한 이름, 관계, 일부 대비 | Storybook a11y 검사를 CI에서 error로 실행 |
| 표현 계약 | 아이콘·그림 우회, 토큰 복제, 문서 충돌 | 정적 계약 검사와 제품 DOM 확인 |
| 브라우저·시각 | 줄바꿈, clipping, 모바일 키보드, 테마 | 대표 화면과 변경된 상태를 직접 확인 |
| 소비 앱 smoke | Next/Vite 경계, SSR, 포털, CSS 충돌 | 지원하는 소비 앱에서 hydration·콘솔 오류 없음 |

같은 CSS 구현을 그대로 재서 확인하는 테스트와 의미 없는 snapshot을 늘리지 않는다. 버튼의 기본 submit 방지, 로딩 중 중복 제출, Dialog focus 복귀처럼 소비자에게 영향을 주는 계약을 테스트한다. 자동 접근성 검사 뒤 키보드와 보조 기술을 이용한 수동 확인을 남긴다.

시각 검증은 지원 모드별 대표 화면과 변경 컴포넌트에 집중한다. 모든 상태×모드×크기를 처음부터 무한 조합으로 찍지 않는다.

## 11. 변경과 확장 규칙

새 컴포넌트나 옵션을 추가할 때 실제 사용처, 기존 요소로 해결하기 어려운 이유, 상태, 접근성, 테마 영향을 먼저 적는다. 한 서비스에만 필요한 비즈니스 옵션은 해당 서비스에 둔다. 재사용 가능성이 높은 기본 접근성 기능은 사용처 수와 무관하게 추가할 수 있다.

- 0.x 단계는 공개 API가 바뀔 수 있다. 초기 운영 정책으로 호환되지 않는 변경은 minor에 모으고 migration 문서를 제공하며 앱은 정확한 버전을 고정한다. 이는 SemVer의 1.x 안정성 보장과 구별한다.
- 1.0 이후 삭제·이름 변경·타입 축소·동작 의미 변경과 호환되지 않는 레이아웃 변경은 major로 분류한다.
- 호환되는 추가는 minor, 기존 계약을 유지하는 수정은 patch로 분류한다.
- 공개 토큰 제거·의미 변경도 API 변경으로 취급한다. 가능한 경우 기존 이름에 별칭과 deprecated 기간을 제공한다.
- 앱마다 라이브러리 내부 파일을 복사해 수정하는 운영을 피한다. 공통 개선 또는 문서화된 앱 확장 지점을 사용한다.
- 첫 적용 전후의 값 중복·수정 지점·접근성 결함을 기록한다. 측정 없이 생산성 향상률이나 성능 우위를 주장하지 않는다.

## 12. 구현 순서와 단계별 종료 조건

| 단계 | 작업 | 종료 조건 |
|---|---|---|
| 방향 검증 | 실제 콘텐츠, 서로 다른 시안, 대표 화면 두 개 | 시각적 선택 이유와 문제 사례를 기록 |
| 기반 | 토큰 확정, 루트 테마, 타입·스타일 규칙 | 모든 토큰 참조·브랜드×모드 대비 확인 |
| 핵심 UI | 위 8개 컴포넌트, stories, 기본 interaction 검사 | native 계약·키보드·오류 상태 확인 |
| 첫 적용 | 실제 목록과 입력 화면으로 교체 | 긴 콘텐츠·모바일·비동기 흐름 확인 |
| 재사용 검증 | 두 번째 앱, pack 설치, SSR/포털 확인 | 비즈니스 의존성 없이 소비 가능 |
| 확장 | 추가 UI, 패키지 운영, 필요 시 JSON 생성 | 실제 사용 근거와 유지보수 담당자 존재 |

달력상 완료일은 서비스 규모와 작업 가능 시간을 확인한 뒤 정한다. 초기 공개 안정 버전은 실제 소비 화면과 배포 검증이 끝난 다음 선언한다.

## 13. 남은 결정

1. 첫 적용 서비스와 실제 대표 화면: 이 선택에 따라 정보 밀도와 기본값을 확정한다.
2. 브랜드 최종값·글꼴: 현재 값은 구조 검증용이다. 폰트 파일은 앱에서 라이선스·로딩 정책을 정하고 제공한다.
3. 대상 브라우저와 정확한 의존성 버전: 구현 시작 시 고정하고 해당 조합으로 smoke를 수행한다.
4. Figma 사용 여부와 변경 담당자: 사용할 경우 토큰 이름·상태 매핑과 반영 책임을 명시한다.

위 항목이 미정이어도 토큰 계약과 책임 경계는 검토할 수 있다. 참조 미리보기의 예시 화면을 실제 서비스 디자인으로 확정한 것으로 취급하지 않는다.

비교 미리보기의 작업 중심·읽기 중심 구성은 같은 예시 콘텐츠와 토큰 계약을 사용한다. 브랜드·명암·행 간격을 바꿔 시각적 선택의 영향을 비교할 수 있다. 행 간격 컨트롤은 설계 탐색용이며 공개 density API를 확정한 것은 아니다. 이 미리보기는 HTML로 만든 비교 자료로, React 컴포넌트 구현이나 Storybook 실행 결과가 아니다.

## 14. 디자인 하네스와 전달

작업 전 규칙 확인, 기존 재료 수집, 같은 콘텐츠로 구성 비교, 동작하는 시안, 브라우저 검토, 교정 기록의 흐름을 [하네스 작업 절차](harness/README.md)로 연결한다. 단순 수정에는 불필요한 시안을 늘리지 않으며 이미 허용된 작업에 새로운 승인 단계를 추가하지 않는다.

프로젝트의 강제 조건은 [rules.md](harness/rules.md), 시각·상태 기준은 [design.md](harness/design.md), 검토와 피드백은 [review.md](harness/review.md), 근거와 변경은 [decisions.md](harness/decisions.md)에서 관리한다. 사용자가 고른 것과 에이전트가 제안한 것을 구별한다. 새 기준이 기존 기준을 대체하면 충돌한 지침도 함께 정리한다.

피드백은 별도 기록 요청 없이 해당 작업의 완료 보고 전에 결정 기록에 남긴다. 같은 범위·취지의 의견은 기존 ID를 갱신하고, 변경된 결정은 새 ID와 대체 관계를 남긴다. 이 절차는 이 프로젝트 지침을 읽고 파일을 수정하는 에이전트에 적용한다. 자세한 범위와 순서는 [자동 기록 절차](harness/rules.md#51-자동-기록-절차)를 따른다.

UI 생성은 항상 성공한다거나 AI 느낌이 사라진다고 보장하지 않는다. 완료는 요청 범위의 산출물, 실제 동작, 화면 확인과 남은 검증의 기록으로 판단한다. 첫 실제 서비스·콘텐츠·지원 브라우저가 정해지면 관련 가정을 갱신하고 소비 앱에서 재검증한다.

재사용할 실제 코드는 [참조 자료 목록](harness/references.md)에 상태와 사용 방법을 적는다. 현재 제공한 템플릿은 비교 자료이며 프로덕션 React 구현이 아니다. 게시·외부 공유는 구현된 기능이나 현재 작업의 완료 조건으로 포함하지 않는다.

## 15. 참고 자료

원문은 토큰·컴포넌트·패턴·문서를 함께 관리하는 출발점으로 활용했다. 이 설계의 지원 범위, API, 초기 값과 단계별 범위는 형의 요구를 바탕으로 새로 정한 제안이다.

- [제공한 글: 디자인 시스템 구축](https://suldenlion.tistory.com/439)
- [추가한 글: 나만의 디자인 하네스 만들기](https://news.hada.io/topic?id=34096) — GeekNews 정리 본문 기준. 연결된 X 원문 전체를 읽었다고 주장하지 않는다.
- [Radix Primitives 소개](https://www.radix-ui.com/primitives/docs/overview/introduction) — 스타일 없는 상호작용 기반과 점진적 도입.
- [React use client](https://react.dev/reference/rsc/use-client) — 모듈 경계와 직렬화 제약.
- [DTCG Format 2025.10](https://www.designtokens.org/tr/2025.10/format/) — 도구 간 토큰 교환 형식. W3C Recommendation으로 표현하지 않는다.
- [Storybook 접근성 검사](https://storybook.js.org/docs/writing-tests/accessibility-testing) — 자동 검사, Vitest 연계와 CI 설정.
- [WCAG 텍스트 대비](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- [WCAG 비텍스트 대비](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- [WCAG 최소 타깃 크기](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- [WAI-ARIA Dialog 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- [WAI-ARIA Checkbox 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/)
- [WAI-ARIA Button 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/button/)
- [Semantic Versioning](https://semver.org/)
