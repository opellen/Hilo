> [English](README.md) · **한국어**

# Hilo — 옵시디언 네이티브 다중 색 하이라이트

> **인라인 마크다운을 깨뜨리지 않는** 다중 색 하이라이트 플러그인. 옵시디언 네이티브 `==text==` 문법을 그대로 활용합니다.

`Hilo`는 **Hi**ghlight + **Lo**wlight의 조합이자, 스페인어로 "실(Thread)"을 뜻합니다. 마크다운 본연의 흐름을 끊지 않고 색을 부드럽게 엮어내는 플러그인의 철학을 담았습니다.

![Hilo — 인라인 마크다운/위키링크가 하이라이트 안에서 살아있고, 하이라이트 안에서 다시 색을 지정하면 자동 분할까지](assets/screenshots/demo-01-hero.png)

▶ **[39초 데모 영상 →](https://youtu.be/fLbVhfi5H6c)**

---

## 왜 Hilo인가

기존 `<mark>` HTML 기반 하이라이트 플러그인은 옵시디언이 mark 내부의 마크다운을 파싱하지 않는 제약 때문에 `**굵게**`, `[[위키링크]]` 같은 인라인 마크다운이 깨집니다. Hilo는 옵시디언이 이미 인식하는 `==text==` 문법에 색상 토큰(`{slug}`)만 추가하여 이 문제를 우회합니다.

| | Hilo | `<mark>` 기반 플러그인 |
|---|---|---|
| `=={red}**굵은 텍스트**==` | ✅ 정상 렌더 | ❌ `**`가 그대로 노출 |
| `=={blue}[[위키링크]]==` | ✅ 정상 렌더 | ❌ 링크 미인식 |
| 노트 이식성 | ✅ 슬러그(`yellow`)만 저장, hex는 설정 | ❌ hex가 노트에 박힘 |
| Export 호환 | ✅ `==text==`는 CommonMark 확장 | △ `<mark>` HTML도 표준이지만 토큰 잔재 |
| 번들 사이즈 | ✅ 약 8KB | ❌ 수십~수백 KB |

---

## 주요 기능

### 다중 색 하이라이트 (`=={color}text==`)
- 슬러그 기반 색상 지정. 마크다운 소스에는 의미 이름만, 색상값은 설정에 저장.
- 인라인 마크다운(`**굵게**`, `[[위키링크]]`, `*기울임*`)이 하이라이트 안에서 정상 작동.

### 모든 뷰에서 일관된 시각
- **Source view / Live Preview / Reading view** 세 모드 모두에서 동일하게 색상이 표시됩니다.
- Live Preview에서 `{color}` 토큰은 자동으로 시각적으로 숨겨지고, 커서를 토큰 위에 두면 다시 나타나 편집할 수 있습니다.
- 편집 중 토큰을 항상 보고 싶다면 **설정 → Hilo → 소스 모드에서 색상 토큰 표시**를 켜세요. 소스 모드에서만 `{color}`가 항상 표시됩니다 (기본 OFF, Live Preview는 무영향).

### 우클릭 컨텍스트 메뉴

![우클릭으로 Highlight 서브메뉴가 열리며 색상 카탈로그를 노출](assets/screenshots/demo-02-context-menu.png)

- **Highlight** → 색상 선택: 선택 영역을 즉시 wrap
- **Change color** → 다른 색상으로 교체
- **Unhighlight**: 마커와 토큰 제거

### 단축키 명령
- 색상별 wrap 명령 (예: `Hilo: Yellow`, `Hilo: Red`)
- `Hilo: Open color palette` — 현재 컨텍스트에 맞는 메뉴를 caret 위치에 표시
- `Hilo: Unhighlight`

설정 → Hotkeys에서 자유롭게 단축키를 할당할 수 있습니다. 또한 **설정 → Hilo** 페이지의 각 색상 row에 현재 할당된 단축키가 표시되며, 키보드 버튼(⌨)을 클릭하면 Hotkeys 페이지로 바로 이동합니다.

### 색상 커스터마이즈

![설정 → Hilo — Color palette 드롭다운, 테마 연동 8색 (슬러그/hex 잠금), Highlight style 드롭다운, 각 스타일 실시간 프리뷰](assets/screenshots/demo-03-settings.png)

- **Color palette 드롭다운** — 두 가지 색상 카탈로그 중 선택:
  - **Builtin (Theme)** — 옵시디언 테마 CSS 변수(`--color-red` ~ `--color-pink`)에 연동된 8색. 테마를 바꾸면 하이라이트 색도 즉시 따라옴. 슬러그/hex는 잠금(테마가 소유), 사용자 색을 위에 얹어 확장은 가능.
  - **Custom** — 3색 파스텔(yellow / red / green)로 시작, 전부 편집 가능.
- 두 팔레트가 공존. 한 팔레트에서 만든 하이라이트가 다른 팔레트로 스위치해도 유지됨 — 색상 맵을 병합하고 슬러그 충돌 시 활성 팔레트가 우선.
- **색상 row별 조작** — 활성화 토글, 화살표로 정렬, 슬러그·hex 편집, 단축키 할당(⌨ 버튼으로 Hotkeys 페이지 바로 이동), 삭제.
- 비활성화된 색상은 메뉴에서 숨겨지지만 기존 하이라이트는 계속 렌더됩니다.

**가독성 자동 개선** (기본 ON). 렌더 타임에 하이라이트 배경 밝기를 자동 보정 — 다크 테마에서는 너무 밝은 색을 어둡게, 라이트 테마에서는 너무 어두운 색을 밝게. Hue·saturation은 유지되며 저장된 팔레트 hex는 절대 수정 안 됨. Underlined 스타일은 얇은 밴드가 잘 보이도록 compensation을 bypass. 토글 OFF 하면 저장된 hex 그대로 렌더.

### 시각 스타일

설정 → Hilo → Highlight style에서 네 가지 렌더 방식 중 선택:

- **Default (solid)** — 텍스트 전체 영역을 색으로 채우는 클래식 형광펜 스타일.

  ![Default — 텍스트 전체 영역 solid 색 채우기](assets/screenshots/demo-04-style-default.png)

- **Lowlight (iA Writer)** — 은은한 배경 + 색상별 진한 밑줄. 밑줄 색은 각 배경색에서 HSL 변환(hue 유지, saturation 100%, lightness -30pp)으로 자동 계산.

  ![Lowlight — 배경 + 진한 밑줄 밴드](assets/screenshots/demo-05-style-lowlight.png)

- **Underlined** — 배경 없이 텍스트 하단만 얇은 컬러 밴드. Light/dark 테마 모두 자연스러움.

  ![Underlined — 배경 없이 하단 컬러 밴드만](assets/screenshots/demo-06-style-underlined.png)

- **Rounded** — 모서리가 둥근 사각형 배경으로 채우는 스타일입니다. 안쪽에 굵게나 취소선이 있어도 하나로 이어져 보이고, 여러 줄로 넘어가면 줄마다 둥근 끝이 생깁니다.

Lowlight/Underlined 둘 다 `box-shadow`로 컬러 밴드를 렌더 — `text-decoration`이 Chromium spellcheck에 override되는 문제 회피.

### Highlightr 마이그레이션
- 기존 `<mark style="...">text</mark>` 형태의 하이라이트에서도 우클릭 메뉴가 작동합니다.
- **Change color** 클릭 시 `=={slug}text==` 형태로 자동 변환.
- **Unhighlight** 클릭 시 mark 태그 제거.
- 노트를 한 번에 일괄 변환하지 않고, 사용하는 곳마다 점진적으로 마이그레이션 가능.

---

## 설치

### 옵시디언 커뮤니티 플러그인
1. 설정 → Community plugins → Browse
2. "Hilo" 검색 → Install → Enable

### 수동 설치
1. [Releases](https://github.com/opellen/Hilo/releases) 페이지에서 최신 버전 다운로드
2. `main.js`, `manifest.json`, `styles.css`를 vault의 `.obsidian/plugins/hilo/` 폴더에 복사
3. 옵시디언 설정 → Community plugins에서 Hilo 활성화

> **이전 버전(`od-highlight`)에서 업그레이드**: vault의 `.obsidian/plugins/od-highlight/` 폴더는 잔재로 남으므로 옵시디언에서 비활성화한 후 폴더를 수동 삭제하세요. 노트의 `=={slug}…==` 토큰은 그대로 호환됩니다.

---

## 사용법

### 기본 하이라이트
1. 텍스트를 선택
2. 우클릭 → **Highlight** → 원하는 색상 클릭
3. 또는 색상별 단축키 사용

선택한 텍스트가 `=={색상이름}텍스트==` 형태로 변환되며 즉시 색상이 적용됩니다. 여러 문단을 선택하면 빈 줄은 그대로 두고 텍스트가 있는 줄마다 따로 하이라이트를 적용합니다.

### 색상 변경
- 하이라이트 하나의 색상을 바꾸려면 그 안에 커서를 놓고 새 색상의 단축키를 누르거나 우클릭 → **Change color**를 선택하세요.
- 하이라이트의 일부나 여러 문단에 걸친 텍스트의 색상을 바꾸려면 해당 텍스트를 선택하고 색상 단축키를 누르거나 우클릭 → **Highlight**를 선택하세요.

### 하이라이트 제거
우클릭 → **Unhighlight**를 선택하거나 `Hilo: Unhighlight`에 지정한 단축키를 누르세요.

- 텍스트를 선택하면 선택한 부분의 하이라이트만 제거되고 나머지 부분은 원래 색상을 유지합니다.
- 선택 영역이 없으면 커서가 놓인 하이라이트 하나가 통째로 제거됩니다. 같은 줄이나 다른 문단의 다른 하이라이트는 그대로 유지됩니다.

### 색상 추가
1. 설정 → Hilo
2. 팔레트 선택 (Builtin은 테마 8색 위에 사용자 색 추가 가능, Custom은 전부 편집 가능)
3. **Add color** 버튼 클릭
4. 슬러그(예: `pink`) + hex(`#ffc0cb`) 입력
5. 즉시 모든 뷰에 반영됩니다.

### Highlightr에서 마이그레이션
기존 `<mark>` 하이라이트 위에 커서를 두고 우클릭하면 같은 메뉴가 나타납니다. **Change color**로 색상을 적용하거나 **Unhighlight**로 제거하세요.

---

## 토큰 형식 안내

Hilo의 출력 포맷은 `=={색상이름}내용==` 인라인 형식 한 가지입니다.

- 색상이름(슬러그): 소문자 알파벳·숫자·하이픈만. (예: `yellow`, `red`, `1st`, `2nd`, `soft-blue`)
- 첫 글자는 알파벳 또는 숫자로 시작 가능
- 슬러그가 설정 카탈로그에 없으면 옵시디언 네이티브 `==text==` 노란색으로 fallback됩니다 — 깨지지 않고 그대로 보이되 색만 옵시디언 기본값.

> **Export 시 주의**: 옵시디언 외부의 마크다운 렌더러는 `{색상이름}` 토큰을 그대로 텍스트로 표시할 수 있습니다. 외부 publish가 필요한 경우 토큰 제거 후 export하시기 바랍니다 (자동 제거 옵션은 후행 계획).

---

## 시각 스타일

### Default (단색 배경)
설정한 배경색이 전체 하이라이트 영역에 적용됩니다.

### Lowlight (iA Writer 풍)
- 배경색 + 색상별 darker underline 조합
- 가독성을 유지하면서 색상별 강조 강도를 자연스럽게 표현
- 모든 색상에 자동 적용되며 색상을 추가/변경할 때마다 underline 색이 자동 재계산됩니다

### Rounded
- 모서리가 둥근 사각형 배경 (padding `0.125em 0.15em`, radius `0.2em`)으로 Highlightr와 같은 값을 씁니다
- 안쪽에 굵게나 취소선이 있어도 하나로 이어져 보입니다
- 여러 줄로 넘어가면 줄마다 둥근 끝이 생깁니다

설정 → Hilo → **Highlight style** 드롭다운에서 선택.

---

## 호환성

- Obsidian 1.5.0 이상
- 데스크톱 + 모바일 (모바일은 베타 — 피드백 환영)
- 모든 옵시디언 뷰 모드(Source / Live Preview / Reading)
- 라이트/다크 테마

---

## 다국어 지원

Hilo는 옵시디언의 인터페이스 언어 설정을 자동으로 감지하여 UI를 표시합니다.

- **지원 언어**: 영어(기본), 한국어
- 감지 기준: 옵시디언의 언어 설정(`localStorage`의 `language` 키)
- 미지원 언어에서는 영어로 표시됩니다

### 언어 변경 시 유의

설정 → About → Language에서 언어를 변경한 후에는 **플러그인을 한 번 재활성화**(설정 → Community plugins → Hilo 토글 off/on)해야 명령어 팔레트의 명령명(`Hilo: Open color palette` 등)이 새 언어로 갱신됩니다. 옵시디언이 명령어를 등록 시점의 텍스트로 고정하기 때문입니다. 설정 화면과 우클릭 메뉴, 모달은 재활성화 없이 즉시 반영됩니다.

### 번역 기여

새로운 언어를 추가하려면 `src/i18n/locales/` 폴더의 `en.ts`를 참고하여 동일한 키 구조로 새 로케일 파일을 만들고 `src/i18n/index.ts`의 dictionary 맵에 등록하면 됩니다.

---

## 의도된 제외 기능

다음 기능은 의도적으로 제외했습니다 (단순성 우선). 향후 사용자 피드백에 따라 검토할 수 있습니다.

- Annotation/메모 기능
- 사이드바 하이라이트 목록(NotesTab)
- 색상 드래그 정렬

---

## Credits

본 플러그인의 우클릭 컨텍스트 메뉴 구조, 설정 UI 흐름, 시각 스타일 카탈로그는 [Chetachi](https://github.com/chetachiezikeuzor)님의 [Highlightr](https://github.com/chetachiezikeuzor/Highlightr-Plugin) 및 [Highlightr+](https://github.com/chetachiezikeuzor/highlightr-plus) 플러그인에서 영감을 받았습니다. 다중 색 하이라이트 플러그인의 원조 격으로, Hilo는 그 패턴을 차용하되 출력 포맷을 `==text==` 네이티브로 교체한 변형입니다.

---

## 개발 도구

Hilo는 [Scaff](https://github.com/opellen/Scaff)로 개발되었습니다 — 가볍고 마크다운 기반인 AI 개발 harness. 모든 단계(페이즈별 구축, 마켓 리뷰 대응, 데모 자산 제작)를 CLI/훅/MCP 없이 `CONTEXT.md` / `GOAL.md` / `ROADMAP.md` 평문 파일로 추적했습니다.

---

## License

MIT
