# notopened.com

[notopened](https://notopened.com/) 대표 홈페이지입니다. GitHub Pages 사용자 사이트(`not-opened.github.io`)로 배포합니다.

## 연결

- 꿈풀이: `/fortune/?tab=dream`
- 사주: `/fortune/`
- MBTI 궁합: `/fortune/?tab=mbti`
- 상식 퀴즈: `/quiz/`
- 바둑·체스·장기 한 수: `/go-chess/`
- 유튜브: [youtube.com/@notopened](https://www.youtube.com/@notopened)
- 블로그: [blog.naver.com/penta309](https://blog.naver.com/penta309)

커스텀 도메인과 HTTPS는 이 저장소의 Pages 설정에서 따로 켭니다.

## 영어 데일리·꿈 상세 정비 (2026-12-13 새벽 5차)

- `/en/daily/` 폴더블 펼침(641~999px): 사진 높이를 `clamp(220px, 38vw, 300px)`로 줄이고 패널 여백을 22×26px로 잡았습니다. 673px 실측 사진 587×256(이전 599×323), 질문 시작 701px(이전 770px)로 질문·선택지가 첫 화면 안에 들어옵니다. 1000px 이상 2단 레이아웃은 기존 값 그대로입니다. `daily.css?v=6`.
- `/en/daily/` 결과 'Keep going' 카드 3장을 사진 퀴즈(`/en/guess-korea/?region=all24`, 24장)·장기(`/en/janggi/`)·사주(`/en/saju/`)로 다시 세우고, 카드 아래 `Read next:` 한 줄에 MBTI·꿈풀이 78편·여행 가이드를 두었습니다. 결과 위 링크 줄은 여행 가이드·사진 출처로 정리했습니다.
- `/en/guess-korea/` 연결 정합: `region=all`(없는 값이라 Seoul Streets 6장으로 떨어짐)을 `region=all24`로 바로잡았습니다(결과 위 링크, 사진 복습의 'Try more landmark photos'). `daily-v2.js?v=15`.
- `/en/dreams/` 상세 78편 하단: 한 줄 텍스트 링크를 전환 카드(`.dream-next`)로 바꿔 `Ask about my dream →`(`/en/ask/?topic=dream`, 질문 선택·예시 문구가 미리 채워짐)와 `Read your saju chart`(`/en/saju/`)를 46px 버튼으로 나란히 두고, '꿈 질문에는 생년월일이 필요 없고 사주만 날짜를 쓴다'는 한 줄을 붙였습니다. `dreams.css?v=6`(78편 모두 같은 카드).
- 배포: `0843da5`. 라이브 검증(2026-12-13 03:10 KST): 14경로×5폭 70측정 HTTP 200·가로 오버플로 0·콘솔/페이지 오류 0·깨진 이미지 0, `/en/daily/` 새 카드·링크 7개 모두 200, `/en/ask/?topic=dream` 진입 시 dream 선택·예시 문구 확인.

## 영어 장기·사주 정비 (2026-12-13 새벽 2차)

- `/en/janggi/`: 마지막으로 풀던 위치를 `localStorage`(`notopened-janggi-last-v1`)에 기억해, 진행 패널에 `Pick up where you left off` 카드로 위치 이름·단계·남은 상태를 보여 주고 `Resume this position`으로 이어 풉니다. `Not now`는 이 화면에서만 숨기고, 공유 링크(`?puzzle=`)와 키보드(A·B·C·H·N)는 그대로입니다. 진행 배지 5종(1·5·10·15·25 클리어)을 잠금/획득으로 표시하고 다음 목표까지 남은 수를 한 줄로 안내합니다. `practice.js?v=10`.
- `/en/saju/`: 결과 요약 문장을 다듬고(`An Earth-leaning chart`, `Wood appears in 1 of 8 characters`), 공유 문구·복사 문구를 자연스러운 영문으로 바꿨습니다. 결과 하단을 무료 질문(`/en/ask/?topic=saju`)·꿈풀이(`/en/dreams/`)·MBTI(`/en/mbti/`) 카드로 잇고 장기·데일리는 작은 링크로 두어, 사주를 본 다음에 갈 곳이 바로 보이게 했습니다. 생년월일·출생시간은 링크에 담지 않습니다. `saju.css?v=5`·`saju.js?v=6`.
- 배포: `5868bc3` (Pages built 2026-12-12T17:03:52Z). 라이브 13경로×5폭 65측정 전부 HTTP 200·가로 오버플로 0·콘솔 오류 0·깨진 이미지 0, 이어서 풀기·배지·키보드·사주 전환 카드 실측 PASS. 증빙 `downloads/night-boost-1213-r2/`.

## 영어 꿈풀이 허브·상세 정비 (2026-12-08 5차)

- `/en/dreams/` 상세 78편 전부에 같은 브레드크럼(`English home › Dream guides › <편>`, `BreadcrumbList` 구조화 데이터 포함)과 `More <theme> dreams →`(`../?theme=<category>#dream-guides`)를 넣었습니다. 기존 `All 78 dream guides →` 링크와 `Related dreams` 3편은 그대로입니다.
- 허브 `browse.js`가 `?theme=`·`?q=` 주소 값을 읽어 칩·검색 상태를 복원합니다. 상세에서 테마로 돌아오면 그 테마 4~14편만 보입니다.
- `/en/`·`/en/about/`의 수치 표기(24 photos, 25 positions, 78 dream guides, 4 themes)를 실제 데이터(사진 24장=4테마×6, 장기 퍼즐 25개, 꿈풀이 78편·허브 카드 78개)와 대조해 확인했습니다.
