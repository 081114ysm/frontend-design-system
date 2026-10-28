"""토큰 원본과 literal 템플릿으로 표시용 fragment를 생성한다. 외부 통신 없음."""

from __future__ import annotations

import argparse
import hashlib
from html import escape
from pathlib import Path
import re


ROOT = Path(__file__).resolve().parents[1]
TOKEN_PATH = ROOT / "design/system/tokens.reference.css"
TEMPLATE_PATH = ROOT / "design/system/preview.template.html"
MARKER = '<style id="uds-reference-tokens"></style>'


def declarations(block: str) -> dict[str, str]:
    return dict(re.findall(r"(--ds-[\w-]+)\s*:\s*([^;]+);", block))


def build_fragment() -> str:
    css = TOKEN_PATH.read_text(encoding="utf-8")
    template = TEMPLATE_PATH.read_text(encoding="utf-8")
    if template.count(MARKER) != 1:
        raise ValueError("템플릿의 토큰 삽입 위치는 정확히 하나여야 합니다.")
    base_match = re.search(r":where\(:root,\s*\[data-ds-root\]\)\s*\{([^{}]+)\}", css)
    dark_match = re.search(
        r':where\(\[data-ds-root\]\[data-theme="dark"\],\s*:root\[data-theme="dark"\]\)\s*\{([^{}]+)\}',
        css,
    )
    if not base_match or not dark_match:
        raise ValueError("토큰의 기본·다크 루트 구조를 확인해 주세요.")
    base = declarations(base_match.group(1))
    dark = declarations(dark_match.group(1))
    theme_names = [name for name in base if name.startswith("--ds-theme-")]
    if not theme_names or any(name not in dark for name in theme_names):
        raise ValueError("다크 모드의 테마 토큰 매핑이 누락됐습니다.")
    host = [':where([data-ds-root][data-theme="host"]) {', "  color-scheme: inherit;"]
    host.extend(f"  {name}: light-dark({base[name]}, {dark[name]});" for name in theme_names)
    host.append("}")
    scoped = css.replace(":root", "[data-ds-preview-root]")
    style = '<style id="uds-reference-tokens">\n' + scoped + "\n" + "\n".join(host) + "\n</style>"
    fingerprint = hashlib.sha256(css.encode()).hexdigest()
    result = f"<!-- ds-token-sha256: {fingerprint} -->\n" + template.replace(MARKER, style, 1)
    if len(result.encode()) >= 1_000_000:
        raise ValueError("미리보기 크기가 표시 한도를 넘었습니다.")
    return result


def build_standalone(fragment: str) -> str:
    inner = (
        '<!doctype html><html lang="ko"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1">'
        '<title>디자인 시스템 비교 화면</title>'
        '<style>html{color-scheme:light}body{margin:0}</style></head><body>'
        + fragment + '</body></html>'
    )
    return (
        '<!doctype html>\n<html lang="ko"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1">'
        '<title>frontend-design-system 미리보기</title>'
        '<style>body{margin:0}iframe{display:block;width:100%;height:100vh;border:0}</style>'
        '</head><body><iframe title="디자인 시스템 비교 화면" srcdoc="'
        + escape(inner, quote=True) + '"></iframe></body></html>\n'
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="디자인 비교용 fragment 생성")
    parser.add_argument("--output", required=True, type=Path, help="생성할 HTML 경로")
    parser.add_argument("--standalone", action="store_true", help="브라우저에서 바로 열 수 있는 iframe 문서 생성")
    args = parser.parse_args()
    output = args.output.expanduser().resolve()
    if output in (TOKEN_PATH.resolve(), TEMPLATE_PATH.resolve()):
        parser.error("토큰이나 템플릿 원본을 출력 경로로 사용할 수 없습니다.")
    try:
        fragment = build_fragment()
        if args.standalone:
            fragment = build_standalone(fragment)
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(fragment, encoding="utf-8")
    except (OSError, ValueError) as error:
        parser.exit(1, f"생성 실패: {error}\n")
    print(f"생성 완료: {output}")


if __name__ == "__main__":
    main()
