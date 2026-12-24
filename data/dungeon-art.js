// =============================================================
// 던전 비주얼 데이터 (그림은 js/ui/dungeon-art.js 가 그림)
//  palette  : 배경 색. skyTop/skyBottom = 먼 배경, deep = 가장 어두운 안쪽,
//             wallFar/wall/wallHi = 벽(먼 것 → 가까운 것 → 밝은 면),
//             floor/floorHi = 바닥, light = 주 광원, accent = 던전 상징색, fog = 안개
//  elements : 여러 RPG·던전 게임에서 흔히 쓰는 요소를 모아 이 던전에 쓴 것 (시안 설명용)
//  mood     : 분위기 한 줄
// 새 던전을 추가하면 여기에도 같은 id로 항목을 추가하고, scene 은 기존 것 중 하나를 고르면 됨
// =============================================================
window.DATA = window.DATA || {};

DATA.dungeonArt = {
  d1: {
    scene: 'cave', lightName: '주황 횃불',
    palette: { skyTop: '#1b2216', skyBottom: '#0e110b', deep: '#070906', wallFar: '#232b1b', wall: '#353f28', wallHi: '#4d5a38',
      floor: '#2a2a1d', floorHi: '#3d3d2a', light: '#ff9a3c', accent: '#6b8e3d', fog: '#b9c7a0' },
    elements: ['울퉁불퉁한 바위벽', '종유석', '이끼', '횃불', '약탈품 더미', '거미줄'],
    mood: '축축한 흙냄새와 횃불 그을음. 어둠 속에서 고블린의 킬킬대는 소리가 울린다.',
  },
  d2: {
    scene: 'mine', lightName: '등불 + 푸른 수정',
    palette: { skyTop: '#19150f', skyBottom: '#0d0b08', deep: '#050403', wallFar: '#221c15', wall: '#3a3024', wallHi: '#6b5638',
      floor: '#2a241c', floorHi: '#4a3f30', light: '#ffc768', accent: '#6fc3ff', fog: '#c9b89a' },
    elements: ['나무 버팀목', '광차 레일', '매달린 등불', '푸른 수정', '무너진 갱도'],
    mood: '삐걱대는 버팀목 사이로 수정이 푸르게 빛난다. 멀리서 곡괭이 소리가 들린다.',
  },
  d3: {
    scene: 'swamp', lightName: '녹색 도깨비불',
    palette: { skyTop: '#0f1d1a', skyBottom: '#1d302b', deep: '#08110f', wallFar: '#16292a', wall: '#0d1a17', wallHi: '#2b4a40',
      floor: '#0f1f1b', floorHi: '#4b7a6d', light: '#8dff9a', accent: '#4b7a6d', fog: '#a8d4c4' },
    elements: ['말라 죽은 고목', '늘어진 덩굴', '검은 수면 반사', '연잎', '짙은 안개', '도깨비불'],
    mood: '발목까지 차오르는 검은 물. 안개 너머 녹색 불빛이 길을 잘못 이끈다.',
  },
  d4: {
    scene: 'fortress', lightName: '붉은 용암',
    palette: { skyTop: '#0d0505', skyBottom: '#3a120a', deep: '#1a0603', wallFar: '#241210', wall: '#2e1a16', wallHi: '#4a2a22',
      floor: '#1f1412', floorHi: '#3a2620', light: '#ff6a1a', accent: '#8a1f1a', fog: '#ff9a5a' },
    elements: ['검은 돌 성벽', '찢어진 깃발', '쇠사슬', '용암 수로', '불티'],
    mood: '숨 쉴 때마다 뜨거운 재가 날린다. 성벽 아래로 용암이 천천히 흐른다.',
  },
  final: {
    scene: 'void', lightName: '보라 균열광',
    palette: { skyTop: '#2a1a45', skyBottom: '#07050d', deep: '#030208', wallFar: '#1c1430', wall: '#2a2040', wallHi: '#4a3a6a',
      floor: '#241c38', floorHi: '#5a3d8a', light: '#c49bff', accent: '#8f6bff', fog: '#b79cff' },
    elements: ['떠 있는 부서진 발판', '별빛 균열', '거꾸로 매달린 기둥', '보랏빛 소용돌이', '떠다니는 돌조각'],
    mood: '위아래가 사라진 차원의 틈. 발밑의 돌이 천천히 허공으로 부서져 나간다.',
  },
};

// 방 진입 장면에 놓이는 방 종류별 풍경 (그림은 dungeon-art.js 의 PROPS)
DATA.roomScenes = {
  battle:   { props: '흩어진 뼈와 발자국', line: '바닥에 새 발자국이 어지럽다. 무언가 기다리고 있다.', action: '⚔️ 전투 시작' },
  elite:    { props: '찢긴 전투 깃발과 해골 더미', line: '해골이 쌓인 깃발 아래, 강한 기척이 느껴진다.', action: '💀 정예와 싸운다' },
  treasure: { props: '빛줄기 아래 보물상자', line: '천장 틈으로 내려온 빛이 상자 하나를 비추고 있다.', action: '💰 상자 열기' },
  event:    { props: '갈림길 표지판과 기묘한 빛구슬', line: '낡은 표지판 옆에서 정체 모를 빛이 일렁인다.', action: '❔ 살펴본다' },
  safe:     { props: '모닥불과 침낭', line: '누군가 쓰던 야영지. 여기라면 잠시 쉴 수 있다.', action: '🏕️ 야영 준비' },
  key:      { props: '열쇠가 놓인 돌 제단', line: '숨겨진 공간 한가운데, 제단 위에서 열쇠가 빛난다.', action: '🗝️ 열쇠를 집는다' },
  boss:     { props: '문양이 새겨진 거대한 문', line: '거대한 문 너머에서 땅을 울리는 숨소리가 들린다.', action: '👑 도전한다' },
};
