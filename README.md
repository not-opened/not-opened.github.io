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

## 영어 꿈풀이 허브·상세 정비 (2026-12-08 5차)

- `/en/dreams/` 상세 78편 전부에 같은 브레드크럼(`English home › Dream guides › <편>`, `BreadcrumbList` 구조화 데이터 포함)과 `More <theme> dreams →`(`../?theme=<category>#dream-guides`)를 넣었습니다. 기존 `All 78 dream guides →` 링크와 `Related dreams` 3편은 그대로입니다.
- 허브 `browse.js`가 `?theme=`·`?q=` 주소 값을 읽어 칩·검색 상태를 복원합니다. 상세에서 테마로 돌아오면 그 테마 4~14편만 보입니다.
- `/en/`·`/en/about/`의 수치 표기(24 photos, 25 positions, 78 dream guides, 4 themes)를 실제 데이터(사진 24장=4테마×6, 장기 퍼즐 25개, 꿈풀이 78편·허브 카드 78개)와 대조해 확인했습니다.
