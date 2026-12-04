# wowsims-forever-ko

WoWSims Forever 인게임 명칭 한글 패치 · 김홍장군

[최신 한글 패치 설치](https://github.com/96ghdrl-web/wowsims-forever-ko/releases/latest/download/wowsims-forever-ko.user.js) · [변경 내역](CHANGELOG.md)

Tampermonkey에서 설치할 수 있습니다. 공식 WoWSims Forever 페이지와 `localhost`, `127.0.0.1`의 모든 포트에서 실행되는 로컬 WoWSims Forever를 지원합니다.

v2.9.4부터는 화면 우측 하단의 **최신 버전으로 업데이트**를 누르고 Tampermonkey의 확인 화면에서 진행할 수 있습니다. v2.9.3 이하에서는 자동 업데이트를 기다리거나 Tampermonkey 대시보드에서 기존 패치를 선택하고 **업데이트 → 시작**을 누르세요. v2.9.1과 이전 버전은 옛 이름으로 등록되어 있으므로 설치 링크를 직접 열면 중복 설치될 수 있습니다. 코드를 직접 복사해 설치한 경우 기존 스크립트의 업데이트 주소 설정부터 확인하세요.

## 개발

작업 전 GitHub의 최신 `main`과 배포본을 확인합니다. 공통 절차는 [개발 및 운영 규칙](AGENTS.md)을 따릅니다. 사용자가 설치하는 파일은 저장소 루트의 `wowsims-forever-ko.user.js`입니다. 번역 데이터와 검증 근거는 `research/`, 스크립트 템플릿과 직접 관리하는 번역 및 테스트는 `wowsims-ko/`에 있습니다. `research/v2/*.csv.gz`는 빌드에서 사용하는 Forever DB2 원본 CSV를 그대로 압축한 파일입니다. 데이터 출처는 `wowsims-ko/verified-names.json`에 기록합니다.

1. 번역이나 동작을 바꿀 때는 템플릿과 번역 원본을 수정합니다. 배포용 스크립트의 헤더에서 `@version`을 올리고, `CHANGELOG.md`에 `## vX.Y.Z` 항목을 추가합니다.
2. 저장소 루트에서 아래 명령을 실행합니다. Node.js 24를 사용합니다. 브라우저 테스트는 끝에 적힌 주소를 열어 결과를 확인합니다.

   ```sh
   node wowsims-ko/build.mjs
   node wowsims-ko/build.mjs --check
   node --check wowsims-forever-ko.user.js
   node wowsims-ko/tests.origins.mjs
   node --test wowsims-ko/tests.release.mjs
   node wowsims-ko/test-server.mjs 8765
   ```

   브라우저 테스트 주소는 `http://127.0.0.1:8765/forever/shaman/enhancement/?unit=1`입니다. 장비 검색, 한국어 화면과 툴팁, 동일 설정의 시뮬레이션 결과를 웹과 로컬에서도 확인합니다.

3. 변경 내역과 검증 결과를 보고하고, 배포 승인을 받은 뒤에만 GitHub의 `main`에 반영합니다. 패치 파일을 변경한 커밋이 `main`에 반영되면 GitHub Actions가 검증을 시작하고, 통과하면 태그와 릴리스를 만들고 스크립트를 첨부한 후 Latest로 게시합니다.

### 미번역 장비 검사

`research/item-audit-v296.json`에 v2.9.6의 등급별 번역률과 잔여 아이템·툴팁·획득처를 기록합니다. 검사 도구는 다운로드한 데이터만 읽습니다. 일반 사용자가 장비 화면을 열 때 이 검사를 실행하지 않습니다.

```sh
node wowsims-ko/audit-items.mjs --db 최신-db.json --previous 기존-db.json --baseline-ref 이전_배포_태그 --out research/item-audit-새버전.json
```

- 각 WoWSims 버전의 `forever/assets/database/db.json`을 사용합니다. `--previous`는 기존 배포에서 사용한 데이터입니다. 이전 사전 파일이 있으면 `--baseline-ref` 대신 `--baseline-manifest 사전.json`을 사용합니다.
- `changes.items`에서 새 ID와 데이터가 바뀐 기존 ID를, `unresolvedNames`와 `unresolvedTooltips`에서 잔여 항목과 조사 근거를 확인합니다. 데이터에서 확인한 이름, 툴팁 원문 검사와 브라우저 관측은 별도 항목입니다.
- `--observed`로 브라우저 표본을 넣을 수 있습니다. JSON 구조는 `{"local":{"before":[{"id":279850,"en":"Curio-Adorned Necklace","name":false,"tooltip":"unchecked"}],"after":[]}}`이며 `web`도 같은 형식을 사용합니다. 툴팁은 `complete`, `partial`, `unchecked`로 기록합니다. 표본 밖의 화면 상태는 미확인으로 집계합니다.
- 새 버전의 툴팁 원문 조사 결과를 별도로 기록했다면 `--tooltip-evidence`로 해당 파일을 지정합니다. 파일에 기록된 장비 데이터의 해시와 패치 버전을 비교해 이전 조사 결과가 다른 아이템에 섞이지 않도록 합니다.

### 직접 배포하기

1. GitHub의 최신 `main`과 Releases에서 배포 버전을 확인합니다. 새 버전은 스크립트 헤더의 `@version`에 적습니다. 번역이나 기능을 바꾸었다면 원본을 수정하고 위 빌드 명령을 실행합니다.
2. `CHANGELOG.md`에 `## vX.Y.Z` 항목을 추가하고, 실제 변경을 `- 변경 내용` 형식으로 한 줄씩 작성합니다. 릴리스 제목과 본문 첫 줄은 GitHub Actions가 붙입니다.
3. 스크립트와 변경 내역을 함께 `main`에 반영합니다. Actions가 성공하면 Releases에서 새 버전과 첨부 파일을 확인하고, 이 문서 상단의 설치 링크를 열어 확인합니다.
