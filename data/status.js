// =============================================================
// 버프 / 디버프
//  type      : 'buff' | 'debuff'
//  unit      : 'turn'    = 전투 턴 단위 (전투가 끝나면 사라짐)
//              'room'    = 던전 방 이동 단위
//              'persist' = 해제할 때까지 계속 (해제 수단 필요!)
//  mods      : maxHp/maxSp/atk/def/mag/spd 는 % (0.1 = +10%)
//              acc/crit/eva/resist 는 수치(포인트) 가감
//  dot       : 전투에서 자기 턴마다 최대 체력 대비 피해
//  dotRoom   : 방을 이동할 때마다 최대 체력 대비 피해 (체력 1 아래로는 안 떨어짐)
//  grantedBy : 이 버프를 걸어줄 수 있는 직업 ('food' = 요리, 'monster' = 몬스터 전용)
//  curedBy   : 디버프를 해제할 수 있는 직업 / 아이템 / 수면 여부
// =============================================================
window.DATA = window.DATA || {};

DATA.status = {
  // ---------------- 직업 전용 버프 ----------------
  fortify:  { name: '철벽', icon: '🛡️', type: 'buff', unit: 'turn', dur: 3, mods: { def: 0.4 }, grantedBy: ['warrior'], desc: '방어력 +40%' },
  taunt:    { name: '도발', icon: '😤', type: 'buff', unit: 'turn', dur: 2, taunt: true, mods: { def: 0.2 }, grantedBy: ['warrior'], desc: '적의 공격을 자신에게 끌어당김, 방어력 +20%' },
  barrier:  { name: '비전 보호막', icon: '🔮', type: 'buff', unit: 'turn', dur: 3, dmgTaken: -0.3, grantedBy: ['mage'], desc: '받는 피해 -30%' },
  blessing: { name: '축복', icon: '✨', type: 'buff', unit: 'turn', dur: 4, regen: 0.06, mods: { atk: 0.1, mag: 0.1 }, grantedBy: ['saint'], desc: '매 턴 체력 6% 회복, 공격력·마력 +10%' },
  valor:    { name: '용맹의 노래', icon: '🎺', type: 'buff', unit: 'turn', dur: 3, mods: { atk: 0.25, mag: 0.15 }, grantedBy: ['bard'], desc: '공격력 +25%, 마력 +15%' },
  haste:    { name: '질풍', icon: '💨', type: 'buff', unit: 'turn', dur: 3, mods: { spd: 0.35, eva: 10 }, grantedBy: ['bard'], desc: '속도 +35%, 회피 +10' },
  shadow:   { name: '그림자 은신', icon: '🌫️', type: 'buff', unit: 'turn', dur: 2, mods: { eva: 40, crit: 20 }, grantedBy: ['rogue'], desc: '회피 +40, 치명타 +20' },
  enraged:  { name: '격노', icon: '💢', type: 'buff', unit: 'persist', mods: { atk: 0.3, spd: 0.15 }, grantedBy: ['monster'], desc: '공격력 +30%, 속도 +15%' },

  // ---------------- 요리 버프 (방 단위) ----------------
  well_fed:   { name: '든든함', icon: '🍖', type: 'buff', unit: 'room', dur: 6, mods: { atk: 0.1, def: 0.1 }, grantedBy: ['food'], desc: '공격력·방어력 +10%' },
  energized:  { name: '활력 충전', icon: '⚡', type: 'buff', unit: 'room', dur: 6, mods: { spd: 0.12 }, spRegen: 0.08, grantedBy: ['food'], desc: '속도 +12%, 방 이동 시 스태미너 추가 회복' },
  sharp_mind: { name: '예리한 감각', icon: '🎯', type: 'buff', unit: 'room', dur: 6, mods: { acc: 10, crit: 8 }, grantedBy: ['food'], desc: '명중 +10, 치명타 +8' },
  hearty:     { name: '원기 왕성', icon: '❤️‍🔥', type: 'buff', unit: 'room', dur: 8, mods: { maxHp: 0.15, resist: 20 }, grantedBy: ['food'], desc: '최대 체력 +15%, 디버프 저항 +20' },
  calm:       { name: '평온', icon: '🍵', type: 'buff', unit: 'room', dur: 6, mods: { maxSp: 0.15, resist: 10 }, fatigueReduce: 0.5, grantedBy: ['food'], desc: '최대 스태미너 +15%, 저항 +10, 피로 누적 절반' },

  // ---------------- 디버프 ----------------
  poison: { name: '중독', icon: '☠️', type: 'debuff', unit: 'persist', dot: 0.06, dotRoom: 0.04,
    curedBy: { jobs: ['saint', 'alchemist'], items: ['antidote', 'panacea'] }, desc: '턴마다 체력 6%, 방 이동마다 4% 피해' },
  bleed: { name: '출혈', icon: '🩸', type: 'debuff', unit: 'persist', dot: 0.05, dotRoom: 0.03, mods: { spd: -0.1 },
    curedBy: { jobs: ['saint'], items: ['bandage', 'panacea'] }, desc: '턴마다 체력 5% 피해, 속도 -10%' },
  burn: { name: '화상', icon: '🔥', type: 'debuff', unit: 'persist', dot: 0.07, dotRoom: 0.03, mods: { def: -0.1 },
    curedBy: { jobs: ['saint', 'alchemist'], items: ['burn_salve', 'panacea'] }, desc: '턴마다 체력 7% 피해, 방어력 -10%' },
  curse: { name: '저주', icon: '👁️', type: 'debuff', unit: 'persist', mods: { atk: -0.25, mag: -0.25, resist: -15 },
    curedBy: { jobs: ['saint'], items: ['holy_water', 'panacea'] }, desc: '공격력·마력 -25%, 저항 -15' },
  food_poison: { name: '식중독', icon: '🤢', type: 'debuff', unit: 'persist', dotRoom: 0.03, mods: { atk: -0.15, maxSp: -0.2 },
    curedBy: { jobs: ['saint', 'alchemist'], items: ['antidote', 'panacea'] }, desc: '공격력 -15%, 최대 스태미너 -20%, 방 이동마다 3% 피해' },
  exhausted: { name: '탈진', icon: '😵', type: 'debuff', unit: 'persist', mods: { atk: -0.2, mag: -0.2, spd: -0.2, acc: -15 },
    curedBy: { jobs: [], items: ['energy_tonic'], sleep: true }, desc: '피로 100%. 공격력·마력·속도 -20%, 명중 -15. 잠을 자거나 강장제로 해소' },
  weak:  { name: '약화', icon: '🫠', type: 'debuff', unit: 'turn', dur: 3, mods: { def: -0.3 },
    curedBy: { jobs: ['saint', 'alchemist'], items: ['panacea'] }, desc: '방어력 -30% (전투 종료 시 사라짐)' },
  slow:  { name: '둔화', icon: '🐌', type: 'debuff', unit: 'turn', dur: 3, mods: { spd: -0.35 },
    curedBy: { jobs: ['saint', 'mage', 'alchemist'], items: ['panacea'] }, desc: '속도 -35% (전투 종료 시 사라짐)' },
  stun:  { name: '기절', icon: '💫', type: 'debuff', unit: 'turn', dur: 1, skipTurn: true,
    curedBy: { jobs: ['saint'], items: ['panacea'] }, desc: '다음 턴 행동 불가' },
  sleep: { name: '수면', icon: '💤', type: 'debuff', unit: 'turn', dur: 2, skipTurn: true, wakeOnHit: true,
    curedBy: { jobs: ['saint'], items: ['panacea'] }, desc: '행동 불가, 공격받으면 깨어남' },
  silence: { name: '침묵', icon: '🤐', type: 'debuff', unit: 'turn', dur: 2, noSkills: true,
    curedBy: { jobs: ['saint', 'bard'], items: ['panacea'] }, desc: '스킬 사용 불가 (공격·방어·아이템만 가능)' },
  blind: { name: '실명', icon: '🙈', type: 'debuff', unit: 'turn', dur: 3, mods: { acc: -30 },
    curedBy: { jobs: ['saint', 'alchemist'], items: ['eye_drops', 'panacea'] }, desc: '명중 -30' },
  fear: { name: '공포', icon: '😱', type: 'debuff', unit: 'turn', dur: 3, failChance: 0.3,
    curedBy: { jobs: ['saint', 'bard'], items: ['panacea'] }, desc: '행동할 때 30% 확률로 몸이 굳어 실패' },
  freeze: { name: '빙결', icon: '🧊', type: 'debuff', unit: 'turn', dur: 2, mods: { spd: -0.4, def: -0.15 },
    curedBy: { jobs: ['saint', 'mage'], items: ['burn_salve', 'panacea'] }, desc: '속도 -40%, 방어력 -15%' },

  // ---------------- 추가 직업 버프 ----------------
  counter: { name: '반격 자세', icon: '🤺', type: 'buff', unit: 'turn', dur: 3, counter: 0.4, grantedBy: ['warrior'], desc: '공격받으면 40% 확률로 반격' },
  regen:   { name: '재생', icon: '🌱', type: 'buff', unit: 'room', dur: 5, regen: 0.04, regenRoom: 0.04, grantedBy: ['alchemist'], desc: '전투 턴마다·방 이동마다 체력 4% 회복 (연금술사의 재생 물약)' },
};

// 상태 아이콘 테두리 종류: 버프 = 방패꼴, 디버프 = 마름모꼴, 지속형(persist) = 점선
for (const id in DATA.status) {
  const s = DATA.status[id];
  s.shape = s.type === 'buff' ? 'shield' : 'diamond';
  s.dashed = s.unit === 'persist';
  s.tone = s.type === 'debuff' ? 'debuff' : (s.grantedBy || []).includes('food') ? 'food' : (s.grantedBy || []).includes('monster') ? 'monster' : 'job';
}
