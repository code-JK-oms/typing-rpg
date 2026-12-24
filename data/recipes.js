// =============================================================
// 요리 & 물약 레시피
//  DATA.cooking : 움직이는 바 미니게임으로 요리
//    speed   : 바늘 속도 배율 (클수록 어려움)
//    great   : 대성공(초록) → 회복 + 버프
//    normal  : 보통(노랑)   → 회복만
//    bad     : 실패(빨강) 시 50% 확률로 나오는 디버프 음식 (나머지 50%는 재료만 날아감)
//    heal/sp : 파티 전원 최대치 대비 회복 비율, fatigue: 파티 피로 증감
//  DATA.alchemy : 물약 제작. 성공률 = base × 제작자 craftSkill
// =============================================================
window.DATA = window.DATA || {};

DATA.cooking = {
  stew: {
    name: '고기 스튜', icon: '🍲', speed: 1.0, ingredients: { meat: 1, vegetable: 1 },
    great:  { name: '특제 고기 스튜', icon: '🍲', heal: 0.6, sp: 0.6, buff: 'well_fed' },
    normal: { heal: 0.35, sp: 0.35 },
    bad:    { name: '새까맣게 탄 스튜', icon: '🫕', heal: 0.1, sp: 0, debuff: 'food_poison' },
  },
  mushroom_soup: {
    name: '버섯 수프', icon: '🥣', speed: 1.1, ingredients: { mushroom: 2 },
    great:  { name: '향긋한 버섯 수프', icon: '🥣', heal: 0.4, sp: 0.6, buff: 'energized' },
    normal: { heal: 0.3, sp: 0.4 },
    bad:    { name: '독버섯 수프', icon: '🍄', heal: 0, sp: 0.1, debuff: 'poison' },
  },
  grilled_fish: {
    name: '생선 구이', icon: '🍢', speed: 1.25, ingredients: { fish: 1, spice: 1 },
    great:  { name: '완벽한 생선 구이', icon: '🍢', heal: 0.5, sp: 0.4, buff: 'sharp_mind' },
    normal: { heal: 0.35, sp: 0.3 },
    bad:    { name: '덜 익은 생선', icon: '🐟', heal: 0.05, sp: 0, debuff: 'food_poison' },
  },
  herb_tea: {
    name: '약초 차', icon: '🍵', speed: 0.9, ingredients: { herb: 2 },
    great:  { name: '명상의 약초 차', icon: '🍵', heal: 0.1, sp: 0.5, fatigue: -25, buff: 'calm' },
    normal: { heal: 0, sp: 0.35, fatigue: -12 },
    bad:    { name: '쓰디쓴 탕약', icon: '🫖', heal: 0, sp: 0.1, fatigue: 10, debuff: 'food_poison' },
  },
  feast: {
    name: '모험가의 만찬', icon: '🍱', speed: 1.45, ingredients: { meat: 1, fish: 1, vegetable: 1, spice: 1 },
    great:  { name: '전설의 만찬', icon: '🍱', heal: 1.0, sp: 1.0, fatigue: -15, buff: 'hearty' },
    normal: { heal: 0.7, sp: 0.7, fatigue: -5 },
    bad:    { name: '엉망이 된 만찬', icon: '🥘', heal: 0.15, sp: 0.1, debuff: 'food_poison' },
  },
};

DATA.alchemy = {
  hp_potion:      { base: 0.80, ingredients: { herb: 2, bottle: 1 } },
  sp_potion:      { base: 0.75, ingredients: { herb: 1, mushroom: 1, bottle: 1 } },
  antidote:       { base: 0.75, ingredients: { herb: 1, mushroom: 1, bottle: 1 } },
  bandage:        { base: 0.85, ingredients: { cloth: 2, herb: 1 } },
  burn_salve:     { base: 0.70, ingredients: { herb: 2, essence: 1 } },
  energy_tonic:   { base: 0.70, ingredients: { herb: 1, spice: 1, bottle: 1 } },
  hp_potion2:     { base: 0.60, ingredients: { herb: 3, essence: 1, bottle: 1 } },
  holy_water:     { base: 0.55, ingredients: { glowdust: 1, bottle: 1 } },
  panacea:        { base: 0.45, ingredients: { herb: 2, essence: 1, glowdust: 1, bottle: 1 } },
  revive_feather: { base: 0.40, ingredients: { glowdust: 2, essence: 2 } },
  repair_kit:     { base: 0.70, ingredients: { cloth: 2, essence: 1 } },
  eye_drops:      { base: 0.75, ingredients: { herb: 1, bottle: 1, fish: 1 } },
  // onlyJobs: 이 직업만 제작 가능 (버프 물약은 해당 직업 전용)
  regen_potion:   { base: 0.65, ingredients: { herb: 2, essence: 1, bottle: 1 }, onlyJobs: ['alchemist'] },
};
