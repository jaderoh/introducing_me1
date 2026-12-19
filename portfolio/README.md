# 반응형 포트폴리오 웹사이트

HTML / CSS / JavaScript(바닐라)만으로 만든 반응형 포트폴리오 사이트입니다. GitHub API로 저장소를 불러와 Projects 섹션에 카드로 표시합니다.

## 🔗 배포 URL
https://<본인-아이디>.github.io/<저장소-이름>/   ← 배포 후 실제 주소로 교체

## 📸 스크린샷
| 데스크톱 (라이트) | 모바일 (다크) |
|---|---|
| ![desktop](images/screenshot-desktop.png) | ![mobile](images/screenshot-mobile.png) |

> 배포 후 직접 캡처해서 `images/` 폴더에 위 파일명으로 저장하세요.

## 🛠 사용 기술
- HTML5 (시맨틱 태그: header, nav, main, section, article, footer)
- CSS3 (CSS 변수, Flexbox, Grid, 미디어 쿼리, transition)
- JavaScript ES6+ (const/let, 화살표 함수, 템플릿 리터럴, 구조분해, map/filter/forEach, async/await, Intersection Observer, localStorage)
- GitHub REST API, GitHub Pages, VS Code + Live Server

## 📁 폴더 구조
```
portfolio/
├── index.html
├── css/style.css
├── js/main.js
├── images/
└── README.md
```

## ⚙️ 사용 전 설정
`js/main.js` 상단의 `GITHUB_USERNAME`을 본인 GitHub 아이디로 변경하세요. 또한 `index.html`의 이름·소개·소셜 링크, `images/profile.svg`(프로필 이미지)를 본인 정보로 교체하세요.

## ✅ 구현 기능
- 반응형(모바일 퍼스트, 768px / 1024px 브레이크포인트), 모바일 햄버거 메뉴
- 부드러운 스크롤, 현재 섹션 메뉴 강조
- 다크 모드 (localStorage 저장, 최초 방문 시 OS 설정 따름)
- 스크롤 애니메이션, 스크롤 탑 버튼, 스크롤 시 네비 배경 변경
- Contact 폼 유효성 검사 (필수값, 이메일 형식, 메시지 10자 이상, 입력 중 실시간 검증)
- GitHub API 연동: 로딩 / 성공 / 에러(재시도 버튼) / 빈 상태, 언어별 필터

## 📏 기준값 (js/main.js 상단 상수)
| 항목 | 값 |
|---|---|
| 스크롤 탑 버튼 표시 | 스크롤 **300px** 이상 |
| 네비게이션 배경 변경 | 스크롤 **60px** 이상 |
| Intersection Observer threshold | **0.2** |

## 🔄 상태 → 렌더링 흐름
1. 다크 모드: 토글 클릭 → `themeState` 변경 → `renderTheme()`
2. 프로젝트: API 호출 → `projectsState.status` 변경 → `renderProjects()`
3. 폼: 입력/제출 → `formState` 변경 → `renderFormErrors()`
4. 필터: 버튼 클릭 → `projectsState.filter` 변경 → `renderProjects()`

## 🚀 로컬 실행 & 배포
- 로컬: VS Code에서 폴더를 열고 **Live Server** → *Open with Live Server*
- 배포: GitHub 저장소에 push → *Settings → Pages → Branch: main / (root)* 저장 → 몇 분 뒤 URL 접속
