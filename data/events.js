/* 바론테일러 이벤트 목록 — 이 파일(또는 연결된 구글 시트) 한 곳만 고치면
   메인 화면 이벤트 칸 · 이벤트 목록(event.html) · 이벤트 상세(event-read.html?id=…)가 함께 바뀝니다.
   2026-12-16 고객 영상 2개(12/15 20:06·20:07) 요청: 메인 영어 문구 아래 이벤트 칸, 진행 중/종료 이벤트 나눠 관리, 눌러서 상세 보기.
   칸 설명
     id     : 영문·숫자 짧은 이름(주소에 쓰임, 겹치지 않게)
     type   : '기간' (시작~종료일이 있는 이벤트) / '상시' (끝나는 날 없는 이벤트)
     title  : 제목          sub : 한 줄 설명
     start / end : 'YYYY-MM-DD' (종료일이 지나면 자동으로 '종료된 이벤트'로 내려감)
     cover  : 대표 사진 경로(없으면 poster 색 포스터로 표시)
     poster : { color, month, tag } — 사진 없을 때 그리는 포스터
     images : 상세 화면에 위에서 아래로 붙는 사진들(포스터·안내 이미지)
     body   : 상세 화면 안내 글(줄마다 한 문단)
     home   : true면 진행 중일 때 메인 화면 이벤트 칸에 나옴
   ※ 아래 기간·문구는 시안용 예시입니다. 실제 이벤트 내용으로 바꿔 주세요. */
window.VT_EVENTS = [
  { id: 'winter-consult', type: '상시', title: '겨울 예복 상담 이벤트', sub: '겨울 예식을 준비하시는 분들을 위한 예복 상담 이벤트',
    cover: 'media/images/shop-event-01-front-pad-901e9fa7-w1640.jpg', images: ['media/images/shop-event-01-front-pad-901e9fa7-w1640.jpg'],
    body: ['겨울 예식을 준비하시는 분들을 위한 예복 상담 이벤트입니다.', '자세한 혜택은 매장 상담으로 안내해 드립니다.'], home: true },
  { id: 'dec-parents', type: '기간', title: '12월 혼주 정장 이벤트', sub: '혼주 정장 패키지', start: '2026-12-01', end: '2026-12-31',
    poster: { color: '#7a2f2c', month: 'DEC', tag: '혼주 정장 패키지' }, body: ['12월 한 달 혼주 정장 패키지 이벤트입니다.', '자세한 혜택은 매장 상담으로 안내해 드립니다.'], home: true },
  { id: 'nov-wedding', type: '기간', title: '11월 한정 예복 이벤트', sub: '겨울 예복 패키지', start: '2026-11-01', end: '2026-11-30',
    poster: { color: '#b88a2e', month: 'NOV', tag: '겨울 예복 패키지' }, body: ['11월 한정 겨울 예복 패키지 이벤트입니다.'], home: true },
  { id: 'sep-business', type: '기간', title: '9월 비즈니스 수트 이벤트', sub: '비즈니스 수트 패키지', start: '2026-09-01', end: '2026-09-30', poster: { color: '#7a5a43', month: 'SEPT', tag: '비즈니스 수트 패키지' }, body: ['9월 비즈니스 수트 패키지 이벤트입니다.'] },
  { id: 'aug-snap', type: '기간', title: '8월 스냅 촬영 이벤트', sub: '스냅 촬영 패키지', start: '2026-08-01', end: '2026-08-31', poster: { color: '#5aa59a', month: 'AUG', tag: '스냅 촬영 패키지' }, body: ['8월 스냅 촬영 패키지 이벤트입니다.'] },
  { id: 'aug-coat', type: '기간', title: '8월 얼리버드 코트 이벤트', sub: '얼리버드 코트', start: '2026-08-01', end: '2026-08-31', poster: { color: '#5aa59a', month: 'AUG', tag: '얼리버드 코트' }, body: ['8월 얼리버드 코트 이벤트입니다.'] },
  { id: 'jul-linen', type: '기간', title: '7월 린넨 수트 이벤트', sub: '여름 린넨 수트', start: '2026-07-01', end: '2026-07-31', poster: { color: '#2f3a4a', month: 'JUL', tag: '여름 린넨 수트' }, body: ['7월 여름 린넨 수트 이벤트입니다.'] },
  { id: 'jun-couple', type: '기간', title: '6월 커플 예복 이벤트', sub: '커플 예복 패키지', start: '2026-06-01', end: '2026-06-30', poster: { color: '#8a8f7a', month: 'JUN', tag: '커플 예복 패키지' }, body: ['6월 커플 예복 패키지 이벤트입니다.'] },
  { id: 'may-spring', type: '기간', title: '5월 봄 예복 이벤트', sub: '봄 예복 패키지', start: '2026-05-01', end: '2026-05-31', poster: { color: '#b88a2e', month: 'MAY', tag: '봄 예복 패키지' }, body: ['5월 봄 예복 패키지 이벤트입니다.'] },
  { id: 'apr-parents', type: '기간', title: '4월 혼주 정장 이벤트', sub: '혼주 정장 패키지', start: '2026-04-01', end: '2026-04-30', poster: { color: '#7a2f2c', month: 'APR', tag: '혼주 정장 패키지' }, body: ['4월 혼주 정장 패키지 이벤트입니다.'] },
  { id: 'mar-graduation', type: '기간', title: '3월 졸업 수트 이벤트', sub: '졸업 수트 패키지', start: '2026-03-01', end: '2026-03-31', poster: { color: '#5aa59a', month: 'MAR', tag: '졸업 수트 패키지' }, body: ['3월 졸업 수트 패키지 이벤트입니다.'] },
  { id: 'feb-newyear', type: '기간', title: '2월 설 맞이 이벤트', sub: '설 맞이 수트', start: '2026-02-01', end: '2026-02-28', poster: { color: '#7a5a43', month: 'FEB', tag: '설 맞이 수트' }, body: ['2월 설 맞이 수트 이벤트입니다.'] },
  { id: 'jan-first', type: '기간', title: '1월 새해 수트 이벤트', sub: '새해 첫 수트', start: '2026-01-01', end: '2026-01-31', poster: { color: '#2f3a4a', month: 'JAN', tag: '새해 첫 수트' }, body: ['1월 새해 첫 수트 이벤트입니다.'] }
];
/* 구글 시트로 관리할 때: 시트 ID를 넣으면 시트 내용이 먼저 쓰이고, 시트를 못 읽으면 위 목록을 씁니다. */
/* 시안용 예시 안내 문구(목록·상세에 작게 표시). 실제 이벤트로 바꾸면 '' 로 비우면 사라집니다. */
window.VT_EVENTS_NOTE = '※ 지금 보이는 이벤트는 시안 확인용 예시입니다. 실제 이벤트로 바꿔 드립니다.';
window.VT_EVENTS_SHEET = '16FxKVXt5RVsFEYfA9Ncu2vkUGH9FzsuXP2qebpMPPCs'; /* 구글 시트 '바론테일러 이벤트 관리 (홈페이지 연결)' — 링크 공개 보기 */
