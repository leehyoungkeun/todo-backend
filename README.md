# 할일 관리 앱 (Todo App)

Firebase Realtime Database를 사용한 할일 관리 웹 애플리케이션입니다.

## 기능

- ✅ 할일 추가
- ✏️ 할일 수정
- 🗑️ 할일 삭제
- ✅ 할일 완료 처리
- 🔍 필터링 (전체/진행중/완료)
- 📊 통계 표시
- 🔄 실시간 동기화

## 기술 스택

- HTML5
- CSS3
- JavaScript (ES6+)
- Firebase Realtime Database

## 설치 및 실행

1. 파일을 웹 서버에 올리거나 로컬에서 실행
2. `index.html` 파일을 브라우저에서 열기

## Firebase 설정

1. Firebase Console에서 Realtime Database 생성
2. `script.js` 파일의 `firebaseConfig` 설정 확인
3. Realtime Database 보안 규칙 설정:

```json
{
  "rules": {
    "todos": {
      ".read": true,
      ".write": true
    }
  }
}
```

## GitHub에 푸시하기

### 방법 1: PowerShell 스크립트 사용

1. `push-to-github.ps1` 파일을 우클릭
2. "PowerShell로 실행" 선택

### 방법 2: 수동으로 실행

터미널에서 `todo-app` 폴더로 이동한 후 다음 명령어 실행:

```bash
git init
git add .
git commit -m "Initial commit: Todo app with Firebase Realtime Database"
git remote add origin https://github.com/leehyoungkeun/todo-backend.git
git branch -M main
git push -u origin main
```

## 라이선스

MIT
