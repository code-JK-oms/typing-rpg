// =============================================================
// 직업 & 스킬
// ★ 새 직업 추가: DATA.jobs 에 항목 추가 + 사용할 스킬을 DATA.skills 에 추가
//   + data/perks.js 에 스킬 트리 추가. 직업 선택·여관·요리 확률 등에 자동 반영됩니다.
// ★ 직업 삭제: DATA.jobs 에서 항목을 지우면 됩니다. (perks.js 의 해당 직업 항목은 무시됨)
//
//  base / growth : 1레벨 능력치 / 레벨당 성장치
//  extra         : 명중(acc)/치명(crit)/회피(eva)/저항(resist) 기본 보정
//  cookSkill     : 요리 실력 (대성공·보통 구간 너비 배율, 1.0 = 보통)
//  craftSkill    : 물약 제작 실력 (성공률 = 레시피 기본 확률 × craftSkill)
//  passive       : 직업 고유 보너스 (perks 의 bonus 키와 같은 이름)
// =============================================================
window.DATA = window.DATA || {};

DATA.jobs = {
  warrior: {
    name: '전사', icon: '⚔️', role: '탱커 · 근접 딜러',
    desc: '두꺼운 갑옷과 강한 체력으로 파티를 지키는 전선의 기둥. 적의 공격을 끌어당기고 파티 전체에 [철벽]을 걸 수 있다.',
    base:   { hp: 130, sp: 45, atk: 14, def: 11, mag: 3, spd: 8 },
    growth: { hp: 16, sp: 3, atk: 3.0, def: 2.4, mag: 0.3, spd: 0.5 },
    extra: { acc: 0, crit: 0, eva: 0, resist: 5 },
    cookSkill: 0.75, craftSkill: 0.55, hireCost: 80,
    skills: ['power_strike', 'taunt', 'riposte'],
    startGear: ['w_sword1', 'a_plate1'],
    passive: {},
    abilities: ['버프 [철벽]·[도발]·[반격 자세] 부여 (전사 전용)','[수상한 제단]을 부술 수 있음'],
  },
  mage: {
    name: '마법사', icon: '🔮', role: '원소 마법 딜러 · 마법 부여',
    desc: '강력한 원소 마법으로 적을 쓸어버린다. 안전구역에서 마법석으로 장비에 마법을 부여·교체할 수 있는 유일한 직업.',
    base:   { hp: 75, sp: 70, atk: 5, def: 4, mag: 16, spd: 9 },
    growth: { hp: 8, sp: 5, atk: 0.5, def: 1.0, mag: 3.4, spd: 0.6 },
    extra: { acc: 5, crit: 0, eva: 0, resist: 5 },
    cookSkill: 0.9, craftSkill: 0.65, hireCost: 90,
    skills: ['fireball', 'frost_nova', 'warmth'],
    startGear: ['w_staff1', 'a_robe1'],
    passive: { enchanter: 1 },
    abilities: ['장비 마법 부여 / 교체 (마법사 전용)', '버프 [비전 보호막] 부여 (마법사 전용)', '[낡은 서재]의 고서 해독'],
  },
  saint: {
    name: '성녀', icon: '😇', role: '치유 · 디버프 해제 · 축복',
    desc: '신성력으로 동료를 치유하고 모든 디버프를 정화한다. 물약 제작 성공률이 높고, 전투 밖에서도 치유·정화가 가능하다.',
    base:   { hp: 90, sp: 65, atk: 6, def: 6, mag: 14, spd: 8 },
    growth: { hp: 10, sp: 4.5, atk: 0.6, def: 1.5, mag: 2.8, spd: 0.5 },
    extra: { acc: 0, crit: 0, eva: 0, resist: 15 },
    cookSkill: 1.1, craftSkill: 1.15, hireCost: 100,
    skills: ['heal', 'purify'],
    startGear: ['w_mace1', 'a_robe1'],
    passive: {},
    abilities: ['모든 디버프 해제 (저주 포함)', '버프 [축복] 부여 (성녀 전용)', '물약 제작 성공률 높음'],
  },
  rogue: {
    name: '도적', icon: '🗡️', role: '치명타 딜러 · 탐색 · 함정 해체',
    desc: '날렵한 몸놀림과 독으로 적의 급소를 노린다. 함정을 해체하고 상자를 안전하게 열며, 퍽을 올리면 숨겨진 열쇠 방을 탐지한다.',
    base:   { hp: 90, sp: 55, atk: 12, def: 6, mag: 4, spd: 14 },
    growth: { hp: 10, sp: 3.5, atk: 2.6, def: 1.4, mag: 0.4, spd: 1.0 },
    extra: { acc: 5, crit: 10, eva: 8, resist: 5 },
    cookSkill: 1.0, craftSkill: 0.6, hireCost: 90,
    skills: ['backstab', 'poison_blade'],
    startGear: ['w_dagger1', 'a_leather1'],
    passive: { trapSense: 1, safeChest: 1 },
    abilities: ['함정 해체, 보물상자 안전하게 열기', '버프 [그림자 은신] 부여 (도적 전용)', '퍽 [열쇠 탐지]로 숨겨진 방 표시'],
  },
  bard: {
    name: '음유시인', icon: '🎻', role: '파티 버프 · 지원',
    desc: '노래로 파티 전체를 고양시킨다. [용맹]·[질풍] 버프는 음유시인만 부를 수 있다. 여행에 익숙해 요리 실력도 좋다.',
    base:   { hp: 95, sp: 70, atk: 8, def: 6, mag: 11, spd: 11 },
    growth: { hp: 11, sp: 4.5, atk: 1.4, def: 1.5, mag: 2.0, spd: 0.8 },
    extra: { acc: 0, crit: 0, eva: 5, resist: 10 },
    cookSkill: 1.25, craftSkill: 0.6, hireCost: 90,
    skills: ['song_valor', 'soothing_song'],
    startGear: ['w_lute1', 'a_leather1'],
    passive: {},
    abilities: ['버프 [용맹의 노래]·[질풍] 부여 (음유시인 전용)', '파티 피로 누적 감소 퍽', '요리 실력 좋음'],
  },
  alchemist: {
    name: '연금술사', icon: '⚗️', role: '물약 제작 · 요리 · 독/산 투척',
    desc: '물약 제작과 요리의 달인. 제작 성공률이 가장 높고 재료를 아끼기도 한다. 전투에서는 산성 플라스크를 던지고 중독·화상 등을 정화한다.',
    base:   { hp: 85, sp: 60, atk: 6, def: 6, mag: 13, spd: 9 },
    growth: { hp: 10, sp: 4.0, atk: 0.8, def: 1.5, mag: 2.6, spd: 0.6 },
    extra: { acc: 0, crit: 0, eva: 0, resist: 10 },
    cookSkill: 1.6, craftSkill: 1.25, hireCost: 100,
    skills: ['acid_flask', 'panacea_mist'],
    startGear: ['w_dagger1', 'a_robe1'],
    passive: { ingredientSave: 0.15 },
    abilities: ['물약 제작 성공률 최고, 재료 15% 확률로 절약', '[재생 물약] 제작 (연금술사 전용 버프)','요리 실력 최고', '중독·화상·출혈·식중독 해제'],
  },
};

// =============================================================
// 스킬
//  target : enemy | allEnemies | ally | allAllies | self | downedAlly
//  kind   : 'phys'(공격력) | 'mag'(마력)  + power = 피해 배율
//  heal   : 마력 × heal 만큼 회복
//  status : 대상(아군)에게 거는 버프 id
//  inflict: 적에게 거는 디버프 { id, chance }
//  cleanse: 'all' 또는 디버프 id 배열
//  revive : 쓰러진 아군을 최대 체력의 해당 비율로 부활
//  field  : true 면 전투 밖(파티 화면)에서도 사용 가능
// =============================================================
DATA.skills = {
  // 전사
  power_strike: { name: '강타', icon: '💥', cost: 12, target: 'enemy', kind: 'phys', power: 1.7, desc: '공격력 170% 피해' },
  taunt:        { name: '도발', icon: '😤', cost: 8, target: 'self', status: 'taunt', desc: '2턴간 적의 공격을 끌어당기고 방어력 +20%' },
  riposte:      { name: '반격 자세', icon: '🤺', cost: 10, target: 'self', status: 'counter', desc: '3턴간 공격받으면 40% 확률로 반격' },
  war_cry:     { name: '전투의 함성', icon: '📯', cost: 20, target: 'allAllies', status: 'fortify', desc: '파티 전체 [철벽] (방어력 +40%, 3턴)' },
  whirlwind:    { name: '회전베기', icon: '🌀', cost: 22, target: 'allEnemies', kind: 'phys', power: 1.0, desc: '모든 적에게 공격력 100% 피해' },
  // 마법사
  fireball:     { name: '화염구', icon: '🔥', cost: 12, target: 'enemy', kind: 'mag', power: 1.8, inflict: { id: 'burn', chance: 0.3 }, desc: '마력 180% 피해, 30% 화상' },
  frost_nova:   { name: '서리 폭발', icon: '❄️', cost: 18, target: 'allEnemies', kind: 'mag', power: 0.9, inflict: { id: 'freeze', chance: 0.35 }, desc: '모든 적에게 마력 90% 피해, 35% 빙결' },
  warmth:       { name: '온기', icon: '♨️', cost: 8, target: 'ally', cleanse: ['freeze', 'slow'], field: true, desc: '아군 1명의 빙결·둔화 해제' },
  arcane_shield:{ name: '비전 보호막', icon: '🔮', cost: 20, target: 'allAllies', status: 'barrier', desc: '파티 전체 받는 피해 -30% (3턴)' },
  inferno:      { name: '지옥불', icon: '🌋', cost: 30, target: 'allEnemies', kind: 'mag', power: 1.4, inflict: { id: 'burn', chance: 0.5 }, desc: '모든 적에게 마력 140% 피해, 50% 화상' },
  // 성녀
  heal:         { name: '치유', icon: '💚', cost: 10, target: 'ally', heal: 2.2, field: true, desc: '아군 1명 체력 회복 (마력 220%)' },
  purify:       { name: '정화', icon: '🌟', cost: 12, target: 'ally', cleanse: 'all', heal: 0.5, field: true, desc: '아군 1명의 모든 디버프 해제 + 소량 회복' },
  mass_heal:    { name: '광역 치유', icon: '💞', cost: 24, target: 'allAllies', heal: 1.3, field: true, desc: '파티 전체 체력 회복 (마력 130%)' },
  bless:        { name: '축복', icon: '✨', cost: 22, target: 'allAllies', status: 'blessing', desc: '파티 전체 [축복] (턴마다 회복, 공격·마력 +10%)' },
  revive:       { name: '부활', icon: '🕊️', cost: 35, target: 'downedAlly', revive: 0.4, field: true, desc: '쓰러진 아군을 체력 40%로 부활' },
  // 도적
  backstab:     { name: '급소 찌르기', icon: '🎯', cost: 10, target: 'enemy', kind: 'phys', power: 1.4, critBonus: 30, desc: '공격력 140% 피해, 치명타 확률 +30' },
  poison_blade: { name: '독 바르기', icon: '🧪', cost: 10, target: 'enemy', kind: 'phys', power: 1.0, inflict: { id: 'poison', chance: 0.8 }, desc: '공격력 100% 피해, 80% 중독' },
  smoke:        { name: '연막', icon: '🌫️', cost: 12, target: 'self', status: 'shadow', desc: '자신에게 [그림자 은신] (회피 +40, 치명 +20)' },
  poison_cloud: { name: '독 안개', icon: '☁️', cost: 22, target: 'allEnemies', kind: 'phys', power: 0.5, inflict: { id: 'poison', chance: 0.6 }, desc: '모든 적에게 공격력 50% 피해, 60% 중독' },
  // 음유시인
  song_valor:   { name: '용맹의 노래', icon: '🎺', cost: 16, target: 'allAllies', status: 'valor', cleanse: ['fear', 'silence'], desc: '파티 전체 공격력 +25%, 마력 +15% (3턴) + 공포·침묵 해제' },
  soothing_song:{ name: '위로의 선율', icon: '🎶', cost: 16, target: 'allAllies', heal: 0.9, field: true, desc: '파티 전체 체력 회복 (마력 90%)' },
  song_haste:   { name: '질풍의 노래', icon: '💨', cost: 18, target: 'allAllies', status: 'haste', desc: '파티 전체 속도 +35%, 회피 +10 (3턴)' },
  lullaby:      { name: '자장가', icon: '💤', cost: 20, target: 'allEnemies', inflict: { id: 'sleep', chance: 0.5 }, desc: '모든 적 50% 확률로 수면' },
  discord:      { name: '불협화음', icon: '📢', cost: 22, target: 'allEnemies', kind: 'mag', power: 0.9, inflict: { id: 'weak', chance: 0.5 }, desc: '모든 적에게 마력 90% 피해, 50% 약화' },
  // 연금술사
  acid_flask:   { name: '산성 플라스크', icon: '🧫', cost: 12, target: 'enemy', kind: 'mag', power: 1.4, inflict: { id: 'weak', chance: 0.6 }, desc: '마력 140% 피해, 60% 약화' },
  panacea_mist: { name: '해독 연무', icon: '🌬️', cost: 18, target: 'allAllies', cleanse: ['poison', 'bleed', 'burn', 'food_poison', 'weak', 'slow', 'blind'], field: true, desc: '파티 전체 중독·출혈·화상·식중독·약화·둔화·실명 해제' },
  firebomb:     { name: '화염병', icon: '🍾', cost: 22, target: 'allEnemies', kind: 'mag', power: 1.1, inflict: { id: 'burn', chance: 0.6 }, desc: '모든 적에게 마력 110% 피해, 60% 화상' },
  heal_mist:    { name: '회복 연무', icon: '🌈', cost: 20, target: 'allAllies', heal: 1.1, field: true, desc: '파티 전체 체력 회복 (마력 110%)' },
};
