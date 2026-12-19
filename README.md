# 눈코입 공방 (프로토타입)

눈을 굴려 눈덩이(1~5개)를 만들고, 손님의 사연에 맞게 파츠를 꽂아 눈사람을 꾸미는 three.js 웹 게임 프로토타입.

- 실행: `index.html`을 브라우저에서 열기 (three.js r128은 CDN에서 불러옴). 로컬 서버(`python3 -m http.server`)를 쓰면 `assets/` 이미지도 정상 로드됨.
- 파츠는 코드에서 윤곽선으로 생성 (`PARTS`), 꽂는 위치는 눈덩이 표면, 회전은 손잡이로 자유 회전.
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

## 구조 메모 (index.html 안의 큰 덩어리)
- `PARTS` 파츠 정의, `CUSTOMERS` 손님과 사연, 눈 굴리기(`updateRoll`, `stackBalls`), 파츠 배치(`applyPose`), AI 평가(`judge`), 상점(`openShop`), 갤러리(`openGallery`)
