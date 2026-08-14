// 배포 시 GitHub Actions 워크플로우가 저장소 Secrets 값으로 이 파일을 덮어씁니다.
// 로컬에서 실행할 때만 Firebase 콘솔 > 프로젝트 설정 > 일반 > 내 앱(웹 앱)의 값을 아래에 채워 넣으세요.
// 설정 방법은 README.md를 참고하세요.
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};
