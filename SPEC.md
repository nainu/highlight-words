원하는 단어를 하이라이트해 주는 Chrome Extension 을 만든다.

# 요구사항

## 핵심 기능
* 어떤 웹페이지에 방문하면, 원하는 단어를 배경색에 형광펜 색을 칠하는 것으로 하이라이트 한다.
* 원하는 단어를 설정에서 추가할 수 있다. exact match 또는 정규식 match 를 활용할 수 있다.

## 하이라이트 동작
* **색상 규칙**: 같은 단어는 같은 색, 다른 단어는 다른 색으로 하이라이트한다. 색상 팔레트가 부족하면 재활용한다.
* **배경 적응**: 요소의 글자색(`color`)으로부터 배경의 dark/light 여부를 추정하여, 하이라이트 색상(투명도/명도)을 적절히 조절한다.
* **대소문자**: case-insensitive 매칭.
* **동적 콘텐츠**: SPA, 무한 스크롤 등 DOM이 동적으로 변하는 페이지에서도 하이라이트를 유지한다 (MutationObserver 활용).
* **겹침 처리**: 여러 단어/정규식이 동일 텍스트에 매칭될 경우, 둘 다 하이라이트한다.
* **매칭 범위**: `<body>` 내 화면에 노출되는 텍스트만 대상으로 한다 (입력 필드, `<script>`, `<style>` 등 제외).

## 사용자 기능
* **On/Off 토글**: 하이라이트를 일시적으로 끄고 켤 수 있다.
* **사이트별 설정**: 도메인 와일드카드 패턴(예: `*.github.com`, `docs.google.com/*`)을 여러 개 지정하여 특정 사이트에서만 동작하거나 제외할 수 있다.
* **단어 목록 관리**: 추가 / 삭제 / 순서 이동 / 변경이 가능하다.
* **Import/Export**: 단어 목록 및 설정을 JSON 형태로 내보내기/가져오기할 수 있다.
* 매칭 카운트 표시는 필요 없다.
* 키보드 단축키는 필요 없다.

## 기술 스택

| 항목 | 선택 | 비고 |
|---|---|---|
| Manifest | V3 | V2 지원 종료 |
| 언어 | TypeScript | |
| 빌드 도구 | Vite + esbuild | HTML은 Vite, content script/service worker는 esbuild로 번들링 |
| 설정 UI | Vanilla TS + HTML/CSS | 프레임워크 없이 경량 구성 |
| 저장소 | `chrome.storage.sync` | 기기 간 동기화 (100KB 제한, 단어 목록 용도로 충분) |
| Content Script 주입 | 정적 주입 (manifest 선언) | 모든 페이지 대상 |
| 드래그 순서 변경 | SortableJS | 경량, 프레임워크 무관 |

## 프로젝트 구조

```
src/
├── shared/               # 공용 모듈
│   ├── types.ts          # WordEntry, SiteRule, HighlightSettings 타입
│   ├── storage.ts        # chrome.storage.sync 래퍼
│   ├── colors.ts         # 16색 팔레트, dark/light 배경 감지, 하이라이트 스타일
│   └── site-matcher.ts   # 도메인 와일드카드 패턴 매칭
├── content/              # Content Script (하이라이트 로직)
│   ├── index.ts          # 진입점 (설정 로드, 메시지 수신)
│   ├── highlighter.ts    # 텍스트 노드 탐색 + 하이라이트 삽입/제거
│   └── observer.ts       # MutationObserver (동적 콘텐츠 대응)
├── background/           # Service Worker
│   └── service-worker.ts # 설치 시 초기화, 메시지 라우팅
├── popup/                # 툴바 팝업
│   ├── popup.html
│   ├── popup.ts          # On/Off 토글, 사이트 활성 상태 표시
│   └── popup.css
└── options/              # 옵션 페이지
    ├── options.html
    ├── options.ts         # 단어 CRUD, 드래그 정렬, 사이트 규칙, Import/Export
    └── options.css
```

### UI 역할 분담
* **Popup**: On/Off 토글, 현재 사이트 활성 상태 표시, Options 페이지 바로가기.
* **Options Page**: 단어 목록 CRUD + 순서 변경, 매칭 타입(exact/regex) 설정, 사이트별 도메인 와일드카드 관리, Import/Export.

## TODO (추후 대응)
* 대규모 페이지(매우 긴 뉴스 피드, 문서 등)에서의 성능 최적화.
* 하이라이트가 기존 페이지 레이아웃/기능에 영향을 주는 케이스 대응.
