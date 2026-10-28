# frontend-design-system

아이콘 없는 프론트엔드 화면을 만들기 위한 **디자인 설계서, CSS 토큰, 비교용 HTML, 디자인 작업 규칙**을 모은 저장소다. 화면마다 색상·간격·버튼 동작을 새로 정하는 일을 줄이고, 디자인을 수정한 이유를 다음 작업에서도 확인할 수 있게 만든다.

현재는 설계와 참조 구현 단계다. 바로 설치해서 쓰는 React UI 패키지나 완성된 웹서비스는 아니다. 기능 개발 하네스는 포함하지 않는다.

## 먼저 확인할 내용

- [어떤 자료가 있는가](#어떤-자료가-있는가)
- [토큰이란 무엇인가](#토큰이란-무엇인가)
- [시작하기](#시작하기)
- [실제 프로젝트에서 사용하기](#실제-프로젝트에서-사용하기)
- [디자인 작업과 피드백](#디자인-작업과-피드백)
- [어떻게 만들었는가](#어떻게-만들었는가)
- [검증 범위와 남은 작업](#검증-범위와-남은-작업)

## 어떤 자료가 있는가

| 자료 | 현재 제공하는 것 | 사용 목적 |
|---|---|---|
| 디자인 설계서 | 계층·토큰·컴포넌트 API·상태 계약 | 실제 UI를 구현할 때 지킬 기준 |
| CSS 토큰 | 색상·간격·글자·형태·명암·브랜드 변수 | 여러 화면에서 같은 역할의 값 공유 |
| 비교용 HTML | 같은 예시 콘텐츠의 작업 중심·읽기 중심 구성 | 구성과 상호작용을 직접 비교 |
| 디자인 하네스 | 작업 규칙·검토표·피드백 결정 기록 | 디자인 판단과 교정을 다음 작업에 전달 |
| 로컬 도구 | 정적 검사·미리보기 생성·선택적 브라우저 검사 | 원본과 결과가 일치하는지 확인 |

설계서에 나오는 `Button`, `TextLink`, `TextField`, `Textarea`, `Checkbox`, `Badge`, `Alert`, `Dialog`는 **구현할 컴포넌트의 계약**이다. 이 이름으로 import할 수 있는 React 코드가 현재 제공되는 것은 아니다.

### 폴더 구조

```text
frontend-design-system/
  README.md                         목적·용어·사용법·만든 과정
  AGENTS.md                         에이전트가 읽는 디자인 작업 지침
  CLAUDE.md                         같은 지침을 연결하는 진입 문서
  design/
    README.md                       상세 설계와 컴포넌트 계약
    system/
      tokens.reference.css          실제 디자인 값의 단일 원본
      preview.template.html         비교 화면의 구조·동작 원본
      preview.png                   실제 참조 화면을 캡처한 이미지
      VERIFICATION.md               확인한 환경·결과·남은 검증
    harness/
      README.md                     디자인 작업 순서
      rules.md                      반드시 지킬 규칙
      design.md                     시각·콘텐츠·상태 기준
      review.md                     검토표와 피드백 작성 형식
      decisions.md                  사용자 조건·제안·교정의 이력
      references.md                 참고 자료와 재사용 코드의 범위
  scripts/
    check_design_contract.py        문서·토큰·참조 HTML 정적 검사
    build_design_preview.py         토큰과 템플릿을 합쳐 HTML 생성
    verify_design_preview.cjs       선택적 실제 브라우저 검사
  design-harness/
    decisions.md                    이전 경로에서 원본으로 연결하는 안내
```

문서를 읽을 때는 이 README, [상세 설계서](design/README.md), [디자인 작업 절차](design/harness/README.md) 순서로 보면 된다. 이전 `design-harness/decisions.md`에는 새 기록을 추가하지 않는다. 실제 원본은 [design/harness/decisions.md](design/harness/decisions.md)다.

## 토큰이란 무엇인가

**디자인 토큰은 반복해서 쓰는 디자인 값에 이름을 붙이고, 그 이름의 의미와 사용처를 함께 정한 것이다.** 예를 들어 `#253b52`라는 색 자체보다 `주요 행동의 배경색`이라는 역할을 기준으로 화면을 작성한다. 여기서 말하는 토큰은 AI의 글자 처리 단위나 로그인 인증 토큰과 다른 개념이다.

이 저장소에서는 CSS custom properties, 즉 `--이름` 형태의 CSS 변수로 토큰을 표현한다. 토큰은 디자인의 약속이고 CSS 변수는 그 약속을 코드에 담는 방법이다. CSS 변수라는 이유만으로 모든 값이 좋은 디자인 토큰이 되는 것은 아니다. [CSS 변수 사용법](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties)

| 구분 | 예시 | 뜻 |
|---|---|---|
| 원시 토큰 | `--ds-p-ink-700` | `#253b52`처럼 색상 자체를 정의 |
| 의미 토큰 | `--ds-color-action-primary` | 테마에 맞는 주요 행동 배경색 |
| 간격 토큰 | `--ds-space-4` | `1rem`이라는 공통 간격 |
| 글자 토큰 | `--ds-text-body` | 본문 글자 크기 `1rem` |
| 형태 토큰 | `--ds-radius-control` | 버튼·입력의 모서리 기준 |

화면에서는 의미 토큰을 우선 사용한다. 원시 값에서 의미 토큰까지의 브랜드·명암 매핑은 CSS 원본에서 관리한다. 특정 컴포넌트만 별도로 바꿀 실제 필요가 생기면 컴포넌트 토큰을 추가하며, 처음부터 모든 버튼 속성에 토큰을 만들지는 않는다.

예를 들어 화면마다 아래 값을 직접 반복하면, 주요 행동색을 바꿀 때 모든 파일을 찾아 수정해야 한다.

```css
.save-button {
  background: #253b52;
  color: #ffffff;
}
```

토큰을 사용하면 같은 역할을 같은 이름으로 연결할 수 있다. 아래 예시는 토큰 CSS가 먼저 적용된 상태를 가정한다.

```css
.save-button {
  background: var(--ds-color-action-primary);
  color: var(--ds-color-action-on-primary);
  padding: var(--ds-space-3) var(--ds-space-4);
  border-radius: var(--ds-radius-control);
  font: inherit;
}
```

다크 모드에서는 의미 토큰이 다른 실제 값으로 연결된다. 버튼 코드는 같은 이름을 유지한다. 다만 토큰을 쓴다고 정보 순서·문구·레이아웃까지 자동으로 좋아지지는 않는다. 실제 콘텐츠로 따로 확인해야 한다.

현재 토큰 원본은 [tokens.reference.css](design/system/tokens.reference.css) 하나다. DTCG JSON 변환이나 Figma 동기화 도구는 구현하지 않았다. 도구 간 교환 형식이 필요해질 때 참고할 자료는 [DTCG Format 2025.10](https://www.designtokens.org/tr/2025.10/format/)이다.

## 시작하기

### 준비물

- 문서·CSS를 읽을 편집기와 Git.
- 미리보기 생성·정적 검사에 사용할 Python 3.9 이상. 별도 Python 패키지 설치는 필요 없다.
- 미리보기를 확인할 브라우저.
- 선택 사항: 자동 브라우저 검사에 필요한 Node.js 18 이상, 설치된 Playwright와 해당 런타임이 지원하는 Chromium 브라우저.

### 1. 저장소 받기

```sh
git clone https://github.com/081114ysm/frontend-design-system.git
cd frontend-design-system
```

비공개 저장소이므로 접근 권한이 있는 GitHub 계정이 필요하다. 저장소를 받은 뒤 디자인 자료를 사용하는 데 GitHub CLI나 GitHub 이슈 설정이 필요한 것은 아니다.

### 2. 기본 검사

저장소 루트에서 실행한다.

```sh
python3 scripts/check_design_contract.py
```

문서 연결, 누락된 토큰 참조, 초기 컴포넌트 계약, 참조 HTML의 아이콘·그림 문자 후보와 구조를 확인한다. 이 검사는 이 저장소의 자료를 대상으로 하며 다른 앱 전체의 디자인·접근성·사용성을 자동 판정하지 않는다.

### 3. 브라우저에서 미리보기 열기

```sh
python3 scripts/build_design_preview.py --standalone --output preview.html
```

생성된 `preview.html`을 브라우저에서 연다. 로컬에서 문서가 필요하면 아래 서버를 실행한 뒤 `http://127.0.0.1:8000/preview.html`에 접속해도 된다.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

`--standalone`은 비교 화면을 iframe으로 감싼 완전한 HTML 문서를 만든다. 옵션이 없으면 기존 렌더러에 넣는 fragment를 만든다. 생성 파일은 원본이 아니며 수정할 때는 템플릿·토큰을 고친 뒤 다시 생성한다. 생성된 미리보기와 검사 결과 폴더는 `.gitignore`에서 제외한다.

비교 화면에서는 작업 중심·읽기 중심 전환, 상태 필터, 완료 선택, 작업 추가와 입력 오류를 확인할 수 있다. 작업 내용은 비교용 예시이며 실제 서비스의 사용자 활동이 아니다. 변경한 작업 목록은 새로고침 후 유지되는 서비스 데이터가 아니다.

![아이콘 없이 텍스트로 조작하는 작업 중심 참조 화면](design/system/preview.png)

위 이미지는 참조 HTML을 실제 브라우저에서 캡처한 것이다. 완성된 React 서비스의 화면이나 운영 실적을 뜻하지 않는다.

### 4. 생성 결과와 원본 대조

```sh
python3 scripts/build_design_preview.py --output preview.fragment.html
python3 scripts/check_design_contract.py --generated preview.fragment.html
```

`--generated`에는 iframe 문서가 아닌 기본 fragment를 전달한다. 생성 결과에는 토큰 CSS의 SHA-256이 포함되므로 원본과 달라졌는지 추적할 수 있다.

선택적 브라우저 검사는 다음과 같다.

```sh
node scripts/verify_design_preview.cjs --preview preview.html --artifacts preview-artifacts
```

기존 런타임 경로가 다르면 `DS_PLAYWRIGHT_MODULE`, `DS_BROWSER_PATH`를 해당 환경에 맞게 설정한다. 검사 스크립트가 Playwright·브라우저를 자동 설치하지는 않는다. 자세한 조건은 [작업 절차](design/harness/README.md)와 [검증 기록](design/system/VERIFICATION.md)을 확인한다.

## 실제 프로젝트에서 사용하기

### CSS 토큰 적용

프로젝트에서 토큰 CSS를 불러오고 문서 루트에 명암·브랜드 속성을 지정한다. 아래 `href`는 HTML 파일 옆에 이 저장소 폴더가 있는 경우의 예시다. 실제 경로는 적용할 프로젝트의 파일·번들러 구조에 맞춘다.

```html
<!doctype html>
<html lang="ko" data-ds-root data-theme="system" data-brand="ink">
  <head>
    <meta charset="utf-8">
    <link rel="stylesheet" href="./frontend-design-system/design/system/tokens.reference.css">
  </head>
  <body>
    <button type="button" class="save-button">저장</button>
  </body>
</html>
```

버튼의 모양은 앞의 `.save-button` 예시처럼 앱 CSS에서 의미 토큰으로 정의한다. CSS 토큰을 불러오는 것만으로 완성된 버튼 컴포넌트가 생기지는 않는다. React·Next.js·Vite 앱에서는 전역 스타일 진입점에서 이 CSS를 로드하고 앱의 컴포넌트를 계약에 맞게 구현해야 한다.

- 명암: `light`, `dark`, `system`.
- 예시 브랜드: `ink`, `forest`. 실제 제품의 최종 브랜드 확정값은 아니다.
- 브랜드와 명암은 같은 `data-ds-root`에 지정한다.
- Dialog 같은 포털도 올바른 테마를 상속하는 위치에 두고 실제 앱에서 확인한다.
- 값은 CSS 원본에서 관리한다. 화면마다 같은 값을 새 변수로 복제하지 않는다.

### 디자인 기준으로 사용

화면 구현 전에 실제 사용자와 콘텐츠를 정하고 [컴포넌트 계약](design/README.md#6-첫-컴포넌트-8개)을 확인한다. 인증·서버 요청·라우팅·업무 상태는 앱에서 처리하고, 공통 UI는 표현과 native 동작을 담당하게 한다.

다른 프로젝트에서 참고할 때는 이 폴더의 경로를 디자인 자료로 전달한다. 해당 프로젝트의 기존 `AGENTS.md`·`CLAUDE.md`를 통째로 덮어쓰지 않는다. 앱별 취향이나 예외를 모든 프로젝트의 공통 조건으로 확대하지 않는다.

## 디자인 작업과 피드백

이 저장소에서 말하는 **하네스**는 에이전트가 확인할 규칙·참고 코드·검토 기준·교정 기록을 연결한 작업 절차다. 새로운 AI 모델이나 상시 실행 서버를 뜻하지 않는다.

1. 대상 화면·사용자·핵심 행동·실제 콘텐츠를 정리한다.
2. 기존 토큰·컴포넌트 계약·관련 화면을 읽는다.
3. 신규 화면이나 구조 변경이면 같은 콘텐츠로 구성을 비교한다. 작은 문구 수정에는 불필요한 시안을 만들지 않는다.
4. 아이콘 없이 기본·로딩·빈 상태·오류·성공과 긴 콘텐츠를 표현한다.
5. 브라우저에서 조작·키보드·초점·작은 화면을 확인한다.
6. 피드백과 수정 근거를 기록하고 다음 작업에서 다시 읽는다.

에이전트에 전달할 요청 예시:

```text
이 저장소의 AGENTS.md와 design/README.md, design/harness/의 규칙을 읽어줘.
대상 프로젝트와 화면: [실제 경로와 화면명]
사용자와 할 일: [누가 무엇을 완료해야 하는지]
콘텐츠: [실제 문구와 데이터, 예시는 따로 표시]
수정 범위: [바꿀 부분과 유지할 부분]
아이콘 없이 기존 토큰을 사용하고, 오류·빈 상태·긴 한국어·모바일을 확인해줘.
검증한 범위와 남은 확인을 구분하고 피드백은 결정 기록에 반영해줘.
```

형이 수정·선호·거절을 전달하면, 이 규칙을 읽고 파일을 수정할 수 있는 에이전트가 같은 작업에서 [결정 기록](design/harness/decisions.md)을 갱신한다. 같은 의견은 기존 ID를 갱신하고, 달라진 결정은 대체 관계를 남긴다. 사용자 요구와 에이전트 제안, 적용 범위와 반영 상태를 구분한다.

매번 기록을 요청할 필요는 없지만 모든 채팅을 자동 감시하는 기능은 아니다. 다른 프로젝트의 지침·기록을 자동 수정하거나 전역 메모리를 변경하지도 않는다.

## 어떻게 만들었는가

1. **목표와 조건부터 정했다.** 여러 화면의 디자인 기준을 공유하되 서비스별 콘텐츠와 정보 순서는 따로 설계하기로 했다. 아이콘·이모지·스피너 없이 보이는 글자로 조작한다는 조건을 정했다.
2. **책임을 나눴다.** 토큰, native 상호작용, 공통 컴포넌트 계약, 화면 패턴과 앱 업무 로직을 구분했다. 공통 UI에 인증·API·라우팅을 섞지 않도록 했다.
3. **실제 값의 원본을 CSS로 만들었다.** `--ds-` 이름으로 색상·간격·글자·형태를 정리하고, 의미 토큰에 브랜드·명암 매핑을 연결했다.
4. **같은 예시 콘텐츠로 두 구성을 만들었다.** 작업 중심·읽기 중심 HTML에서 정보 밀도와 정렬을 비교하고 선택·입력·오류 상태를 구현했다.
5. **반복할 검토를 도구로 옮겼다.** 문서·토큰·HTML 정적 검사와 미리보기 생성 도구, 브라우저 확인 스크립트를 만들었다. 키보드 선택 뒤 초점이 사라지던 문제처럼 실제 관찰한 문제를 고치고 기록했다.
6. **디자인 자료만 남겼다.** 기능 개발 하네스를 검토했던 이력은 있으나 사용자 요청에 따라 제거했다. 현재는 디자인 시스템·디자인 검토·피드백 기록에 집중한다.

이 선택의 근거와 변경 이력은 [결정 기록](design/harness/decisions.md), 참고한 자료의 범위는 [참조 목록](design/harness/references.md)에 남겼다. 특정 색상이나 글꼴만 바꿔서 디자인의 개성이 완성됐다고 판단하지 않는다.

## 검증 범위와 남은 작업

| 구분 | 현재 상태 |
|---|---|
| CSS 토큰·비교 HTML·검사·생성 도구 | 참조 구현 제공 |
| 텍스트 조작·입력 오류·선택·IME 방어·초점·작은 화면 | 참조 HTML에서 확인한 범위와 환경을 검증 기록에 명시 |
| React 컴포넌트 라이브러리·패키지 배포 | 미구현 |
| Storybook·Figma 라이브러리·자동 동기화 | 미구현 |
| 실제 소비 앱·인증·API 통합 | 미검증 |
| 전체 접근성·스크린리더·실제 모바일 기기 | 미검증 범위가 남아 있음 |

검사 통과는 확인한 항목의 결과다. 자동 검사만으로 전체 접근성·실서비스 적합성·디자인의 자연스러움을 보장하지 않는다. 실제 환경·확인일·결과와 남은 검증은 [VERIFICATION.md](design/system/VERIFICATION.md)에서 관리한다.

## 참고 자료

- [디자인 시스템 구축](https://suldenlion.tistory.com/439): 토큰·컴포넌트·문서화 구조의 출발점.
- [나만의 디자인 하네스 만들기](https://news.hada.io/topic?id=34096): 규칙·프로토타입·교정 기록을 연결하는 흐름. GeekNews 정리 본문 기준이며 연결된 X 원문 전체를 읽은 것으로 표현하지 않는다.
- [CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties): CSS 변수의 선언과 사용.
- [DTCG Format 2025.10](https://www.designtokens.org/tr/2025.10/format/): 도구 간 디자인 토큰 교환 형식. 현재 저장소가 이 JSON 형식을 구현했다는 의미는 아니다.
