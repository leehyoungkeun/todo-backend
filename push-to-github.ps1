# GitHub에 푸시하기 위한 PowerShell 스크립트
# 이 파일을 우클릭하여 "PowerShell로 실행"을 선택하거나
# PowerShell에서 실행: .\push-to-github.ps1

# 현재 디렉토리에서 실행
$currentDir = Get-Location

Write-Host "현재 위치: $currentDir" -ForegroundColor Green

# Git 초기화 (이미 있다면 스킵)
if (-not (Test-Path .git)) {
    Write-Host "Git 저장소 초기화 중..." -ForegroundColor Yellow
    git init
} else {
    Write-Host "Git 저장소가 이미 존재합니다." -ForegroundColor Green
}

# 모든 파일 추가
Write-Host "파일 추가 중..." -ForegroundColor Yellow
git add .

# 커밋
Write-Host "커밋 중..." -ForegroundColor Yellow
git commit -m "Initial commit: Todo app with Firebase Realtime Database"

# 원격 저장소 추가 (이미 있다면 제거 후 재추가)
Write-Host "원격 저장소 설정 중..." -ForegroundColor Yellow
$existingRemote = git remote get-url origin 2>$null
if ($existingRemote) {
    git remote remove origin
}
git remote add origin https://github.com/leehyoungkeun/todo-backend.git

# 브랜치를 main으로 변경
Write-Host "브랜치를 main으로 변경 중..." -ForegroundColor Yellow
git branch -M main

# 푸시
Write-Host "GitHub에 푸시 중..." -ForegroundColor Yellow
Write-Host "인증이 필요할 수 있습니다." -ForegroundColor Cyan
git push -u origin main

Write-Host "완료!" -ForegroundColor Green

