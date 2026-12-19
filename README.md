# 눈코입 공방 (프로토타입)

눈을 굴려 눈덩이(1~5개)를 만들고, 손님의 사연에 맞게 파츠를 꽂아 눈사람을 꾸미는 three.js 웹 게임 프로토타입.

- 실행: `index.html`을 브라우저에서 열기 (three.js r128은 CDN에서 불러옴). 로컬 서버(`python3 -m http.server`)를 쓰면 `assets/` 이미지도 정상 로드됨.
- 파츠는 코드에서 윤곽선으로 생성 (`PARTS`), 꽂는 위치는 눈덩이 표면, 회전은 선택한 파츠의 오른쪽 패널(X/Y/Z 슬라이더), 위치 이동은 점선 원 드래그.
- 상점: 코인으로 파츠 구매, 진행 상황과 갤러리는 브라우저 localStorage에 저장.
- AI 손님 평가는 Claude 아티팩트 환경의 `sample` 기능을 사용함. 그 밖의 환경에서는 간단한 규칙 채점으로 대체됨.

## 폴더
- `index.html` 게임 전체
- `assets/` 손님 스프라이트 등 이미지 (선택)

## 같이 개발하기
1. 저장소 클론: `git clone https://github.com/youngchae407/snowman.git`
2. 로컬 실행: 폴더에서 `python3 -m http.server 8000` → http://localhost:8000
3. 작업은 브랜치에서: `git checkout -b feature/<이름>` → 커밋 → push → Pull Request
4. `main`은 항상 열어서 플레이되는 상태로 유지
5. 같은 파일(`index.html`)을 동시에 고치면 충돌이 나기 쉬우니, 작업 전에 `git pull`하고 맡은 기능을 미리 나눠 두기

## 파일 구조
| 파일 | 내용 |
|---|---|
| `index.html` | 화면(HTML)만. 스타일과 스크립트를 불러옴 |
| `css/style.css` | 전체 스타일 |
| `js/parts.js` | 파츠 정의(`PARTS`), 상점 파츠, 저장(localStorage) |
| `js/icons.js` | 아이콘(SVG)과 손님 얼굴 그림. 이모지 대신 `ic('이름')`으로 씀 |
| `js/customers.js` | 손님과 사연(`CUSTOMERS`) |
| `js/scene.js` | three.js 장면, 땅, 나무, 눈, 눈덩이 재질 |
| `js/parts3d.js` | 파츠 3D 모델 생성, 표면에 붙이는 자세 계산(`applyPose`) |
| `js/state.js` | 게임 상태, 카메라, 레이캐스트 |
| `js/interaction.js` | 선택, 트레이, 포인터 조작, 점선 원 이동, 회전 패널, 연출 |
| `js/roll.js` | 눈 굴리기, 쌓기 |
| `js/ai.js` | 눈사람 설명 생성, 사진 캡처, AI 평가(`judge`) |
| `js/people.js` | 손님 캐릭터(달걀형 얼굴, 머리, 옷) 모델링 |
| `js/people-glb.js` | 손님 GLB 모델(`assets/models/<key>.glb`)을 불러와 시트 비율로 손보고 걷기용 관절을 붙임. 없으면 people.js 캐릭터로 대체 |
| `js/shop3d.js` | 가게 안 장면(카운터 시점), 걸어 들어오는 손님 |
| `js/meta-ui.js` | 갤러리, 파츠 상점 |
| `js/flow.js` | 게임 흐름(손님 순서, 정산) |
| `js/main.js` | 메인 루프, 시작 |

스크립트는 `index.html`의 `<script>` 순서대로 로드되고 전역 변수를 공유함. 순서를 바꾸지 말 것.
