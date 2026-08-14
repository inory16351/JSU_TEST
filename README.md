# 반응속도 측정 웹앱

버튼(화면 전체)을 클릭해 게임을 시작하고, 화면이 빨간색으로 바뀌는 순간 클릭까지 걸린 시간(ms)을 측정하는 웹앱입니다.

## 동작

1. 화면(파란색)을 클릭하면 게임이 시작됩니다.
2. 1~12초 사이 랜덤한 시간이 지나면 화면이 빨간색으로 바뀝니다.
3. 빨간색으로 바뀐 뒤 클릭하면 반응 시간(ms)이 초록 화면에 표시됩니다.
4. 결과 화면에서 닉네임을 입력하고 저장하면 Firebase(Firestore)에 기록이 저장됩니다.
5. 빨간색으로 바뀌기 전에 클릭하면 실패 처리되고, 다시 클릭하면 처음부터 재시작됩니다.
6. 결과 화면에는 최고 기록 TOP 5 랭킹이 표시됩니다.

## 파일 구조

- `index.html`, `style.css` : 화면 UI
- `src/game.js` : 게임 상태 전이 로직 (idle → waiting → ready → result / failed)
- `src/firebase-config.js` : Firebase 프로젝트 설정값 (로컬 실행용, 배포 시에는 GitHub Secrets 값으로 자동 대체됨)
- `src/firebase-service.js` : `saveScore(nickname, ms)`, `getTop(n)` — 점수 저장/조회 함수
- `src/main.js` : UI와 게임 로직, Firebase 연동을 연결하는 진입점

## Firebase 설정 방법

이 프로젝트는 별도의 서버 없이 Firebase(Firestore)를 백엔드로 사용합니다. 아래 순서대로 본인의 Firebase 프로젝트를 준비해주세요.

### 1. Firebase 프로젝트 생성

1. [Firebase 콘솔](https://console.firebase.google.com/)에 접속해 새 프로젝트를 생성합니다.
2. 좌측 메뉴에서 **Firestore Database**로 이동해 데이터베이스를 생성합니다. (프로덕션 모드 선택, 리전은 가까운 곳으로 선택)

### 2. 웹 앱 등록 및 설정값 확인

1. 프로젝트 개요 화면에서 `</>` (웹 앱 추가) 아이콘을 클릭해 웹 앱을 등록합니다.
2. 등록 후 나타나는 `firebaseConfig` 객체 값을 복사합니다.

> Firebase 웹 설정값(apiKey 포함)은 비밀키가 아니라 공개되어도 되는 클라이언트 식별 정보입니다. 다만 아래 Firestore 보안 규칙으로 실제 접근 권한을 제어해야 합니다. 이 프로젝트에서는 값 관리를 위해 GitHub Secrets를 사용합니다.

### 3. GitHub Secrets 등록 (배포용)

저장소 **Settings > Secrets and variables > Actions > New repository secret**에서 아래 6개를 등록합니다. 값은 2번에서 복사한 `firebaseConfig`의 각 필드입니다.

| Secret 이름 | firebaseConfig 필드 |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | `appId` |

등록해두면 배포 워크플로우가 실행될 때마다 이 값들로 `src/firebase-config.js`를 자동 생성해 배포합니다. 저장소 코드에는 실제 값이 커밋되지 않습니다.

로컬에서 실행할 때는 `src/firebase-config.js`를 직접 열어 같은 값을 채워 넣으면 됩니다(이 변경은 커밋하지 않는 것을 권장합니다).

### 4. Firestore 보안 규칙 설정

콘솔의 **Firestore Database > 규칙** 탭에서 아래 규칙을 붙여넣고 게시합니다. 누구나 기록을 저장(생성)하고 랭킹을 조회(읽기)할 수 있지만, 기존 기록을 수정하거나 삭제할 수는 없고, 저장되는 값의 형태도 검증합니다.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /scores/{scoreId} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasAll(['nickname', 'ms', 'createdAt'])
                    && request.resource.data.nickname is string
                    && request.resource.data.nickname.size() > 0
                    && request.resource.data.nickname.size() <= 20
                    && request.resource.data.ms is number
                    && request.resource.data.ms > 0
                    && request.resource.data.ms <= 12000;
      allow update, delete: if false;
    }
  }
}
```

## GitHub Pages 배포

`main` 브랜치에 push되면 `.github/workflows/deploy.yml` 워크플로우가 자동으로 GitHub Pages에 배포합니다.

1. GitHub 저장소 **Settings > Pages**에서 Source를 **GitHub Actions**로 설정합니다.
2. 이 브랜치를 `main`에 병합(또는 push)하면 워크플로우가 실행되어 자동 배포됩니다.
3. 배포 후 `https://<사용자명>.github.io/<저장소명>/` 주소로 접속할 수 있습니다.

## 로컬 실행

빌드 과정 없이 정적 파일로 동작하므로, 로컬에서는 아래처럼 정적 서버로 실행하면 됩니다.

```bash
npx serve .
# 또는
python3 -m http.server
```

`src/firebase-config.js`에 실제 값을 채워 넣기 전까지는(또는 GitHub Secrets 미등록 상태로 배포된 경우) 게임 진행(반응 속도 측정)은 정상 동작하지만, 기록 저장/랭킹 조회는 실패합니다.
