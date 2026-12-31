/* ════════════════════════════════════════════════════════════
   플레이어스 홈페이지에서 자주 바뀌는 내용은 이 파일만 고치면 됩니다.
   따옴표(' ')와 쉼표(,)는 지우지 마세요.
   ════════════════════════════════════════════════════════════ */

window.SITE = {

  /* 문의를 받을 메일 주소 */
  email: 'playusofficial@gmail.com',

  /* 문의를 메일 앱 없이 바로 받고 싶을 때, 폼 서비스에서 받은 주소를 넣습니다.
     비워 두면 방문자의 메일 앱이 열립니다. */
  formEndpoint: '',

  /* 사무소 */
  offices: [
    { name: '부산', address: '부산광역시 영도구 와치로 31' },
    { name: '도쿄', address: '東京都港区赤坂 赤坂光和ビル 5F' },
  ],

  /* ── 진행 중인 일과 모집공고 ──────────────────────────────
     area   : 'retail'(유통) 또는 'content'(콘텐츠)
     status : 화면에 보이는 상태 (모집 중 / 진행 중 / 준비 중 …)
     when   : 시기
     start, end : 넣으면 그 기간에만 '진행 중'으로 보이고, 끝나면 자동으로 사라집니다.
     contact: 버튼을 눌렀을 때 미리 선택될 문의 종류
              popup, japan, film, ad, coprod, consult, cast, etc
     home   : true 이면 첫 화면 아래에도 보입니다.
     내리고 싶으면 { 부터 }, 까지 지우면 됩니다.                */
  notices: [
    {
      area: 'retail', status: '진행 중', start: '2026-12-31', end: '2027-01-15', home: true,
      title: '원후쿠오카 빌딩 3층 코스뷰티 팝업',
      when: '2026년 12월 31일 ~ 2027년 1월 15일',
      body: '후쿠오카 텐진의 ONE FUKUOKA BLDG. 3층 팝업 공간에서 코스뷰티 팝업 존을 운영합니다.',
      button: '다음 팝업 참여 문의', contact: 'popup',
    },
    {
      area: 'retail', status: '모집 중', home: true,
      title: '시부야 미야시타 파크 팝업 참여 브랜드',
      when: '2027년 3월 예정',
      body: '도쿄 시부야에서 함께 매대를 열 브랜드를 찾습니다. 화장품은 위생허가 기간이 필요하니 일찍 연락 주세요.',
      button: '이 팝업 참여 문의', contact: 'popup',
    },
    {
      area: 'retail', status: '모집 중',
      title: '일본 온라인 판매를 시작할 브랜드',
      when: '상시',
      body: '일본 온라인몰에 처음 들어가려는 국내외 브랜드의 입점과 판매, 마케팅을 대행합니다.',
      button: '온라인 유통 상담', contact: 'japan',
    },
    {
      area: 'content', status: '준비 중', home: true,
      title: '실제 배우를 촬영하는 AI 장편영화',
      when: '2027년 제작 목표',
      body: '배우의 연기와 카메라는 실제로 찍고 세계는 AI로 만드는 극장용 장편을 준비하고 있습니다. 공동 제작사와 투자사를 찾습니다.',
      button: '공동 제작 제안', contact: 'coprod',
    },
    {
      area: 'content', status: '진행 중',
      title: '「RENDER」 12분 확장판',
      when: '제작 중',
      body: '제주AI국제필름페스티벌 최우수상 수상작을 더 긴 다큐멘터리 단편으로 확장하고 있습니다. 상영과 배급 제안을 받습니다.',
      button: '상영·배급 문의', contact: 'film',
    },
    {
      area: 'content', status: '모집 중',
      title: '배우와 모션 퍼포머',
      when: '상시',
      body: '리얼액션 촬영에 참여할 배우, 무술과 무용 등 움직임이 강한 퍼포머의 프로필을 받습니다.',
      button: '프로필 보내기', contact: 'cast',
    },
  ],

  /* ── 팝업·전시 기록 (위에서부터 최신순) ── */
  records: [
    { date: '2026.12.31 – 2027.1.15', place: '후쿠오카 ONE FUKUOKA BLDG. 3F', what: '코스뷰티 팝업 존' },
    { date: '2026.10.21 – 23', place: '도쿄 시부야 히카리에홀', what: 'PLUG IN Editorial 전시' },
    { date: '2024.9.5 – 15', place: '도큐백화점 타마플라자', what: '르아위 팝업' },
    { date: '2024.7.26 – 28', place: '도쿄 나카메구로', what: '코스뷰티 × SUTP 베케이션 팝업' },
    { date: '2024.6.16 – 29', place: '부산 피아크', what: 'FROM SHIBUYA TO BUSAN, 일본 브랜드 기획 팝업' },
    { date: '2023.9.4 – 10.3', place: '부산 피아크 5F', what: '코스뷰티 팝업' },
    { date: '2023.6.26 – 28', place: '도쿄 시부야 스크램블 스퀘어 5F', what: '알스파이더 팝업' },
  ],

  /* 문의 종류 */
  contactTypes: {
    popup: '일본 팝업 참여',
    japan: '일본 유통·진출',
    film: '영화·애니메이션 제작',
    ad: '광고·기업 영상',
    coprod: '공동 제작·투자',
    consult: '제작 컨설팅',
    cast: '배우·스태프 지원',
    etc: '그 밖의 문의',
  },
};
