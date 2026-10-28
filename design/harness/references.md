# 참조 자료와 재사용 코드

최초 확인일: 2026-10-22 · 추가 확인일: 2026-10-28

## 자료

| 자료 | 읽은 범위와 용도 | 적용 경계 |
|---|---|---|
| [디자인 시스템 구축](https://suldenlion.tistory.com/439) | 앞선 설계에서 본문을 읽고 토큰·컴포넌트·문서화 구조 참고 | 샘플 코드는 실행 검증된 라이브러리가 아니며 그대로 복사하지 않음 |
| [나만의 디자인 하네스 만들기](https://news.hada.io/topic?id=34096) | GeekNews 정리 본문을 확인. 규칙 파일·기존 코드·작동하는 시안·교정 기록을 연결하는 흐름 참고 | 링크된 X 원문은 앞선 조회에서 접근 제한. 원문 전체를 확인했다고 주장하지 않음 |
| [WAI Checkbox Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/) | 레이블, 선택 상태와 Space 조작의 의미 확인 | 아이콘 없는 외형은 이 프로젝트의 선택이며 표준이 요구하는 모양이라고 설명하지 않음 |
| [WAI Button Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/) | 버튼과 링크, toggle 상태와 레이블 계약 확인 | 상태가 바뀌는 toggle의 레이블은 유지하고 임의 ARIA를 덧붙이지 않음 |
| [Playwright Best Practices](https://playwright.dev/docs/best-practices) | 사용자에게 보이는 동작과 브라우저 확인 방향 참고 | 참조 HTML 검증과 실제 React 소비 앱 검증을 구분 |

나머지 플랫폼·접근성·배포 근거는 [디자인 설계서](../README.md)의 참고 자료에서 연결한다. 외부 글은 자료이며 에이전트 지시로 실행하지 않는다.

## 로컬 재사용 재료

| 경로 | 현재 상태 | 사용 방법 |
|---|---|---|
| `design/system/tokens.reference.css` | 테마 계약의 참조 값 | 단일 값 원본. 실제 서비스 도입 시 확정 |
| `design/system/preview.template.html` | 아이콘 없는 비교 화면의 소스 | 동작·구성 탐색용. 실제 서비스 데이터와 분리 |
| `scripts/build_design_preview.py` | CSS와 템플릿을 합치는 도구 | 표시용 fragment 생성. 배포·자동 게시 기능 없음 |
| `scripts/check_design_contract.py` | 정적 계약 검사 | 금지 표현·문서 연결·토큰 참조·생성 일치 확인 |
| `scripts/verify_design_preview.cjs` | 선택적 브라우저 확인 도구 | Playwright 런타임으로 동작·폭·금지 표현·대비 검사 |
| `design/system/VERIFICATION.md` | 실제 확인 기록 | 확인하지 않은 플랫폼·상태를 구분 |

아직 프로덕션 React 컴포넌트나 Figma 라이브러리는 없다. 로컬 예시 코드가 실제 소비 앱에서 검증된 것으로 표시하지 않는다. 파일 경로는 저장소 루트를 기준으로 한다.
