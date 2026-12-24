// =============================================================
// 아이템
//  DATA.traits    : 장비 특성 (장비 종류마다 고유)
//  DATA.equipment : 장비 기본형 (slot: weapon | armor | accessory)
//                   level = 등장 레벨, dur = 기본 최대 내구도
//  DATA.items     : 소모품 / 재료 / 도구 (겹쳐서 보관)
//                   use: heal/sp(최대치 비율), cleanse, revive, fatigue, buff, debuff, party(파티 전체)
// =============================================================
window.DATA = window.DATA || {};

DATA.traits = {
  balanced: { name: '균형 잡힘', desc: '명중 +5', stats: { acc: 5 } },
  sharp:    { name: '날카로움', desc: '치명타 +5', stats: { crit: 5 } },
  light:    { name: '가벼움', desc: '회피 +5, 속도 +1', stats: { eva: 5, spd: 1 } },
  heavy:    { name: '중장갑', desc: '속도 -2, 저항 +5', stats: { spd: -2, resist: 5 } },
  twohand:  { name: '양손 무기', desc: '공격력이 높지만 속도 -1, 명중 -3', stats: { spd: -1, acc: -3 } },
  sturdy:   { name: '견고함', desc: '내구도 소모 -35%', wearMult: 0.65 },
  fragile:  { name: '섬세함', desc: '내구도 소모 +40%', wearMult: 1.4 },
  holy:     { name: '신성', desc: '저항 +8', stats: { resist: 8 } },
  arcane:   { name: '마력 공명', desc: '최대 스태미너 +8', stats: { maxSp: 8 } },
  vampiric: { name: '흡혈', desc: '피해량의 5% 회복', stats: { lifesteal: 5 } },
  resonant: { name: '울림', desc: '마력 +2, 회피 +3', stats: { mag: 2, eva: 3 } },
};

DATA.slots = { weapon: '무기', armor: '방어구', accessory: '장신구' };

DATA.equipment = {
  // ---------- 무기: 검 ----------
  w_sword1: { name: '녹슨 장검', icon: '🗡️', slot: 'weapon', level: 1, dur: 50, stats: { atk: 6 }, traits: ['balanced'] },
  w_sword2: { name: '강철 장검', icon: '🗡️', slot: 'weapon', level: 5, dur: 60, stats: { atk: 12 }, traits: ['balanced'] },
  w_sword3: { name: '기사의 대검', icon: '⚔️', slot: 'weapon', level: 9, dur: 70, stats: { atk: 21 }, traits: ['twohand', 'sturdy'] },
  w_sword4: { name: '룬 블레이드', icon: '🗡️', slot: 'weapon', level: 13, dur: 65, stats: { atk: 27, mag: 5 }, traits: ['balanced', 'arcane'] },
  w_sword5: { name: '용살자의 검', icon: '⚔️', slot: 'weapon', level: 17, dur: 80, stats: { atk: 37 }, traits: ['twohand', 'sharp'] },
  w_axe1:   { name: '전투 도끼', icon: '🪓', slot: 'weapon', level: 4, dur: 55, stats: { atk: 12 }, traits: ['twohand'] },
  w_axe2:   { name: '처형자의 도끼', icon: '🪓', slot: 'weapon', level: 12, dur: 70, stats: { atk: 28 }, traits: ['twohand', 'vampiric'] },
  // ---------- 무기: 단검 ----------
  w_dagger1: { name: '낡은 단검', icon: '🔪', slot: 'weapon', level: 1, dur: 40, stats: { atk: 5 }, traits: ['sharp', 'light'] },
  w_dagger2: { name: '독사의 송곳니', icon: '🔪', slot: 'weapon', level: 7, dur: 45, stats: { atk: 13 }, traits: ['sharp', 'light'] },
  w_dagger3: { name: '그림자 칼날', icon: '🔪', slot: 'weapon', level: 14, dur: 50, stats: { atk: 25 }, traits: ['sharp', 'vampiric'] },
  // ---------- 무기: 지팡이 ----------
  w_staff1: { name: '견습생 지팡이', icon: '🪄', slot: 'weapon', level: 1, dur: 40, stats: { mag: 6 }, traits: ['arcane'] },
  w_staff2: { name: '수정 지팡이', icon: '🪄', slot: 'weapon', level: 6, dur: 40, stats: { mag: 13 }, traits: ['arcane', 'fragile'] },
  w_staff3: { name: '대마법사의 지팡이', icon: '🪄', slot: 'weapon', level: 12, dur: 50, stats: { mag: 23 }, traits: ['arcane'] },
  w_staff4: { name: '별빛 지팡이', icon: '🌟', slot: 'weapon', level: 17, dur: 45, stats: { mag: 33 }, traits: ['arcane', 'fragile'] },
  // ---------- 무기: 메이스 ----------
  w_mace1: { name: '나무 메이스', icon: '🔨', slot: 'weapon', level: 1, dur: 55, stats: { atk: 4, mag: 4 }, traits: ['holy'] },
  w_mace2: { name: '은빛 메이스', icon: '🔨', slot: 'weapon', level: 8, dur: 60, stats: { atk: 9, mag: 11 }, traits: ['holy', 'sturdy'] },
  w_mace3: { name: '성광의 홀', icon: '🔱', slot: 'weapon', level: 15, dur: 60, stats: { atk: 14, mag: 22 }, traits: ['holy'] },
  // ---------- 무기: 악기 ----------
  w_lute1: { name: '여행자의 류트', icon: '🪕', slot: 'weapon', level: 1, dur: 40, stats: { atk: 3, mag: 5 }, traits: ['resonant'] },
  w_lute2: { name: '요정의 하프', icon: '🎼', slot: 'weapon', level: 9, dur: 45, stats: { atk: 5, mag: 14, spd: 2 }, traits: ['resonant', 'light'] },
  w_lute3: { name: '천상의 리라', icon: '🎵', slot: 'weapon', level: 16, dur: 45, stats: { atk: 8, mag: 24, spd: 4 }, traits: ['resonant', 'holy'] },

  // ---------- 방어구 ----------
  a_plate1:   { name: '낡은 사슬갑옷', icon: '🥋', slot: 'armor', level: 1, dur: 60, stats: { def: 6, maxHp: 10 }, traits: ['heavy'] },
  a_plate2:   { name: '강철 판금갑옷', icon: '🛡️', slot: 'armor', level: 6, dur: 75, stats: { def: 13, maxHp: 25 }, traits: ['heavy', 'sturdy'] },
  a_plate3:   { name: '용비늘 갑옷', icon: '🐲', slot: 'armor', level: 14, dur: 90, stats: { def: 26, maxHp: 50 }, traits: ['heavy'] },
  a_leather1: { name: '가죽 갑옷', icon: '🦺', slot: 'armor', level: 1, dur: 50, stats: { def: 4, maxHp: 5 }, traits: ['light'] },
  a_leather2: { name: '강화 가죽갑옷', icon: '🦺', slot: 'armor', level: 7, dur: 55, stats: { def: 10, maxHp: 15 }, traits: ['light'] },
  a_leather3: { name: '그림자 망토', icon: '🧥', slot: 'armor', level: 15, dur: 55, stats: { def: 17, maxHp: 30, eva: 5 }, traits: ['light'] },
  a_robe1:    { name: '천 로브', icon: '👘', slot: 'armor', level: 1, dur: 40, stats: { def: 2, maxSp: 10, mag: 2 }, traits: ['arcane'] },
  a_robe2:    { name: '마력 로브', icon: '👘', slot: 'armor', level: 8, dur: 45, stats: { def: 7, maxSp: 20, mag: 5 }, traits: ['arcane'] },
  a_robe3:    { name: '성자의 예복', icon: '🥻', slot: 'armor', level: 16, dur: 50, stats: { def: 13, maxSp: 35, mag: 10 }, traits: ['holy', 'arcane'] },

  // ---------- 장신구 ----------
  c_ring1:   { name: '구리 반지', icon: '💍', slot: 'accessory', level: 1, dur: 60, stats: { atk: 2 }, traits: [] },
  c_amulet1: { name: '나무 부적', icon: '📿', slot: 'accessory', level: 1, dur: 60, stats: { resist: 5, maxHp: 10 }, traits: ['holy'] },
  c_charm:   { name: '행운의 부적', icon: '🍀', slot: 'accessory', level: 4, dur: 60, stats: { crit: 5, eva: 3 }, traits: [] },
  c_ring2:   { name: '은 반지', icon: '💍', slot: 'accessory', level: 6, dur: 60, stats: { mag: 4, maxSp: 10 }, traits: [] },
  c_amulet2: { name: '수호 목걸이', icon: '📿', slot: 'accessory', level: 8, dur: 60, stats: { def: 5, maxHp: 25 }, traits: ['sturdy'] },
  c_ring3:   { name: '금 반지', icon: '💍', slot: 'accessory', level: 12, dur: 60, stats: { atk: 6, mag: 6 }, traits: [] },
  c_amulet3: { name: '용의 심장', icon: '❤️', slot: 'accessory', level: 16, dur: 70, stats: { maxHp: 60, resist: 12 }, traits: ['holy'] },
};

DATA.items = {
  // ---------- 물약 ----------
  hp_potion:     { name: '체력 물약', icon: '🧪', type: 'potion', price: 30, combat: true, use: { heal: 0.4 }, desc: '체력 40% 회복' },
  hp_potion2:    { name: '상급 체력 물약', icon: '⚗️', type: 'potion', price: 90, combat: true, use: { heal: 0.8 }, desc: '체력 80% 회복' },
  sp_potion:     { name: '스태미너 물약', icon: '🥤', type: 'potion', price: 35, combat: true, use: { sp: 0.5 }, desc: '스태미너 50% 회복' },
  antidote:      { name: '해독제', icon: '💊', type: 'potion', price: 25, combat: true, use: { cleanse: ['poison', 'food_poison'] }, desc: '중독·식중독 해제' },
  bandage:       { name: '붕대', icon: '🩹', type: 'potion', price: 15, combat: true, use: { cleanse: ['bleed'], heal: 0.1 }, desc: '출혈 해제 + 체력 10% 회복' },
  burn_salve:    { name: '화상 연고', icon: '🧴', type: 'potion', price: 25, combat: true, use: { cleanse: ['burn', 'freeze'] }, desc: '화상·빙결 해제' },
  holy_water:    { name: '성수', icon: '💧', type: 'potion', price: 70, combat: true, use: { cleanse: ['curse'] }, desc: '저주 해제' },
  panacea:       { name: '만병통치약', icon: '🌡️', type: 'potion', price: 160, combat: true, use: { cleanse: 'all', heal: 0.2 }, desc: '모든 디버프 해제 + 체력 20% 회복' },
  energy_tonic:  { name: '활력 강장제', icon: '🍶', type: 'potion', price: 50, combat: true, use: { cleanse: ['exhausted'], sp: 0.3, fatigue: -30 }, desc: '탈진 해제, 스태미너 30% 회복, 파티 피로 -30' },
  eye_drops:     { name: '안약', icon: '👁️‍🗨️', type: 'potion', price: 25, combat: true, use: { cleanse: ['blind'] }, desc: '실명 해제' },
  regen_potion:  { name: '재생 물약', icon: '🌱', type: 'potion', price: 80, combat: true, use: { buff: 'regen' }, desc: '[재생] 버프: 턴·방 이동마다 체력 4% 회복 (5방). 연금술사만 제작 가능' },
  revive_feather:{ name: '부활의 깃털', icon: '🪶', type: 'potion', price: 130, combat: true, use: { revive: 0.3 }, desc: '쓰러진 아군을 체력 30%로 부활' },
  // ---------- 도구 ----------
  repair_kit:  { name: '수리 키트', icon: '🧰', type: 'tool', price: 40, desc: '안전구역에서 장비 1개 수리' },
  magic_stone: { name: '마법석', icon: '💎', type: 'tool', price: 110, desc: '마법사가 장비에 마법을 부여·교체할 때 소모' },
  // ---------- 재료 ----------
  meat:      { name: '고기', icon: '🥩', type: 'material', price: 10, desc: '요리 재료' },
  vegetable: { name: '채소', icon: '🥬', type: 'material', price: 6, desc: '요리 재료' },
  mushroom:  { name: '버섯', icon: '🍄', type: 'material', price: 6, desc: '요리·물약 재료' },
  fish:      { name: '생선', icon: '🐟', type: 'material', price: 10, desc: '요리 재료' },
  spice:     { name: '향신료', icon: '🧂', type: 'material', price: 12, desc: '요리·물약 재료' },
  herb:      { name: '약초', icon: '🌿', type: 'material', price: 8, desc: '요리·물약 재료' },
  bottle:    { name: '빈 병', icon: '🫙', type: 'material', price: 5, desc: '물약 재료' },
  cloth:     { name: '천 조각', icon: '🧵', type: 'material', price: 6, desc: '붕대·수리 키트 재료' },
  essence:   { name: '몬스터 정수', icon: '💠', type: 'material', price: 20, desc: '상급 물약·수리 키트 재료' },
  glowdust:  { name: '빛나는 가루', icon: '✨', type: 'material', price: 45, desc: '성수·만병통치약·부활의 깃털 재료' },
};

// 마을 상점 기본 판매 목록
DATA.shopStock = ['hp_potion', 'sp_potion', 'antidote', 'bandage', 'burn_salve', 'eye_drops', 'holy_water', 'energy_tonic', 'repair_kit', 'magic_stone',
  'meat', 'vegetable', 'mushroom', 'fish', 'spice', 'herb', 'bottle', 'cloth'];
