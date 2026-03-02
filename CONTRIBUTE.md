# Contributing

## 기술 스택

| 항목 | 선택 | 비고 |
|---|---|---|
| Manifest | V3 | |
| 언어 | TypeScript | |
| 빌드 도구 | Vite + esbuild | HTML은 Vite, content script/service worker는 esbuild로 번들링 |
| 설정 UI | Vanilla TS + HTML/CSS | |
| 저장소 | `chrome.storage.sync` | 기기 간 동기화 |
| Content Script 주입 | 정적 주입 (manifest 선언) | |
| 드래그 순서 변경 | SortableJS | |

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

- **Popup**: On/Off 토글, 현재 사이트 활성 상태 표시, Options 페이지 바로가기.
- **Options Page**: 단어 목록 CRUD + 순서 변경, 매칭 타입(exact/regex) 설정, 사이트별 도메인 와일드카드 관리, Import/Export.

## 개발 환경 설정

```bash
npm install
```

## 빌드

```bash
npm run build
```

`dist/` 삭제 → TypeScript 타입 체크 → Vite 빌드 + esbuild 번들링이 순서대로 실행됩니다.

## Chrome에 로드

1. `chrome://extensions` 접속
2. 우측 상단 **개발자 모드** 활성화
3. **압축해제된 확장 프로그램을 로드합니다** 클릭
4. `dist` 폴더 선택
