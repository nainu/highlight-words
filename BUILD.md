# 빌드 및 배포

## 빌드

```bash
npm install
npm run build
```

빌드 결과물은 `dist/` 폴더에 생성됩니다.

## 로컬에서 설치 (개발/테스트용)

1. `chrome://extensions` 접속
2. 우측 상단 **개발자 모드** 활성화
3. **압축해제된 확장 프로그램을 로드합니다** 클릭
4. `dist` 폴더 선택

## 다른 컴퓨터에 배포

빌드 후 `dist` 폴더를 zip으로 압축해서 전달합니다.

```bash
npm run build
cd dist && zip -r ../highlight-words.zip . && cd ..
```

받는 쪽에서는 Node.js나 빌드 과정 없이 설치할 수 있습니다.

1. zip 파일 압축 해제
2. `chrome://extensions` → **개발자 모드** 활성화
3. **압축해제된 확장 프로그램을 로드합니다** → 압축 해제한 폴더 선택

## 참고

- 단어 목록과 설정은 `chrome.storage.sync`에 저장되므로, 같은 Google 계정으로 Chrome에 로그인되어 있으면 기기 간 자동 동기화됩니다.
- 개발자 모드로 설치한 확장은 Chrome 시작 시 경고가 표시될 수 있으나, 정상 동작에는 영향 없습니다.
