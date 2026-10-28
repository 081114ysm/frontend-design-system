"""문서·토큰·표현 계약의 정적 검사. 시각적 품질이나 WCAG 전체를 판정하지 않는다."""

from __future__ import annotations

import argparse
from html.parser import HTMLParser
import os
from pathlib import Path
import re
import sys

from build_design_preview import ROOT, TOKEN_PATH, TEMPLATE_PATH, build_fragment


REQUIRED = [
    "AGENTS.md", "CLAUDE.md", "README.md", "design/README.md", "design/system/VERIFICATION.md",
    "design/harness/README.md", "design/harness/rules.md", "design/harness/design.md",
    "design/harness/review.md", "design/harness/decisions.md", "design/harness/references.md",
    "design-harness/decisions.md",
]
ICON_CODE = re.compile(
    r"data-lucide|data-icon|@?fortawesome|font-awesome|lucide-react|@radix-ui/react-icons|"
    r"@heroicons|react-icons|material-icons|IconButton|leftIcon|rightIcon|startIcon|endIcon",
    re.IGNORECASE,
)
PICTOGRAPHS = re.compile("[\U0001f000-\U0001faff\u2190-\u21ff\u2300-\u23ff\u25a0-\u27ff\ufe0f\u200d]")


class FragmentAudit(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.errors: list[str] = []
        self.ids: list[str] = []

    def handle_starttag(self, tag: str, attributes: list[tuple[str, str | None]]) -> None:
        attrs = dict(attributes)
        if tag in {"html", "head", "body", "svg", "img", "canvas", "i", "object", "embed"}:
            self.errors.append(f"금지되거나 검토가 필요한 태그: {tag}")
        if attrs.get("role") == "img" or (tag == "input" and attrs.get("type") == "image"):
            self.errors.append("그림 역할 또는 이미지 입력은 비교 화면에서 사용하지 않습니다.")
        if attrs.get("id"):
            self.ids.append(attrs["id"])
        if tag == "button" and attrs.get("type") not in {"button", "submit", "reset"}:
            self.errors.append("버튼의 type을 명시해 주세요.")
        if "tabindex" in attrs:
            self.errors.append("비교 화면에 임의 tabindex를 추가하지 않습니다.")


def check(generated: Path | None) -> list[str]:
    errors = []
    for relative in REQUIRED:
        path = ROOT / relative
        if not path.is_file():
            errors.append(f"필수 문서 누락: {relative}")
            continue
        content = path.read_text(encoding="utf-8")
        for target in re.findall(r"\]\(([^)]+)\)", content):
            if re.match(r"[a-zA-Z][\w+.-]*:", target) or target.startswith("#"):
                continue
            local = target.split("#", 1)[0]
            if local and not (path.parent / local).exists():
                errors.append(f"문서 연결 누락: {relative} -> {target}")
    css = TOKEN_PATH.read_text(encoding="utf-8")
    template = TEMPLATE_PATH.read_text(encoding="utf-8")
    definitions = set(re.findall(r"(--ds-[\w-]+)\s*:", css))
    references = set(re.findall(r"var\((--ds-[\w-]+)", css))
    if references - definitions:
        errors.append(f"누락된 토큰 참조: {sorted(references - definitions)}")
    template_refs = set(re.findall(r"var\((--ds-[\w-]+)", template))
    template_definitions = set(re.findall(r"(--ds-[\w-]+)\s*:", template))
    if template_refs - definitions - template_definitions:
        errors.append(f"미리보기의 누락된 토큰: {sorted(template_refs - definitions - template_definitions)}")
    for label, content in [("템플릿", template), ("토큰 CSS", css)]:
        if ICON_CODE.search(content):
            errors.append(f"{label}에 아이콘 코드가 있습니다.")
        if PICTOGRAPHS.search(content):
            errors.append(f"{label}에 장식 문자 또는 이모지 후보가 있습니다.")
        if re.search(r"(?:mask(?:-image)?|background-image)\s*:", content, re.I):
            errors.append(f"{label}의 이미지·마스크 표현은 직접 검토해야 합니다.")
        if re.search(r"content\s*:\s*['\"][^'\"]+['\"]", content, re.I):
            errors.append(f"{label}의 CSS 생성 문자를 제거해 주세요.")
    if re.search(r"#[0-9a-fA-F]{3,8}\b|(?:rgb|hsl|oklch|color-mix)\(", template):
        errors.append("템플릿에 직접 정의한 색상 값이 있습니다. 토큰을 사용해 주세요.")
    audit = FragmentAudit()
    audit.feed(template)
    errors.extend(audit.errors)
    if len(audit.ids) != len(set(audit.ids)):
        errors.append("정적 HTML에 중복 id가 있습니다.")
    if "viz-carousel" in template:
        errors.append("아이콘 없는 비교 화면은 텍스트 전환을 사용합니다.")
    main = (ROOT / "design/README.md").read_text(encoding="utf-8")
    component_section = main.split("## 6.", 1)[-1].split("### 6.1", 1)[0]
    components = re.findall(r"\| `([A-Za-z]+)` \|", component_section)
    if components != ["Button", "TextLink", "TextField", "Textarea", "Checkbox", "Badge", "Alert", "Dialog"]:
        errors.append(f"초기 컴포넌트 계약 불일치: {components}")
    for folder, directories, files in os.walk(ROOT):
        directories[:] = [name for name in directories if name not in {"node_modules", ".git", "dist", "build", "__pycache__"}]
        if "package.json" not in files:
            continue
        package_file = Path(folder) / "package.json"
        if ICON_CODE.search(package_file.read_text(encoding="utf-8")):
            errors.append(f"아이콘 의존성 검토 필요: {package_file.relative_to(ROOT)}")
    expected = build_fragment()
    if generated and generated.read_text(encoding="utf-8") != expected:
        errors.append("생성 미리보기가 원본과 다릅니다. 생성 도구를 다시 실행해 주세요.")
    return errors


def main() -> None:
    parser = argparse.ArgumentParser(description="디자인 하네스·토큰·아이콘 없는 표현 계약 검사")
    parser.add_argument("--generated", type=Path, help="원본과 대조할 생성 미리보기")
    args = parser.parse_args()
    try:
        errors = check(args.generated)
    except (OSError, ValueError) as error:
        parser.exit(1, f"검사 실패: {error}\n")
    if errors:
        for error in errors:
            print(f"실패: {error}", file=sys.stderr)
        parser.exit(1)
    print("통과: 문서 연결, 토큰 참조, 초기 API, 금지 표현, fragment 구조, 생성 계약")
    print("별도 확인 필요: 동적 DOM, CSS 도형 우회, 키보드·스크린리더·실제 화면의 사용성")


if __name__ == "__main__":
    main()
