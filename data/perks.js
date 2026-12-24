// =============================================================
// 직업 퍽 스킬 트리
//  각 직업마다 3갈래(col 0~2) × 3단계(tier 1~3)
//  requires : 이 퍽을 배우려면 필요한 선행 퍽과 랭크 → 상위 퍽을 찍어야 연결된 특전이 열림
//  minLevel : 배울 수 있는 최소 레벨
//  stats    : 랭크당 고정 능력치 (+)
//  pct      : 랭크당 % 능력치 (maxHp/maxSp/atk/def/mag/spd)
//  bonus    : 랭크당 특수 보너스 (게임 시스템이 읽는 키)
//  unlockSkill : 배우면 새 스킬 해금
// =============================================================
window.DATA = window.DATA || {};

DATA.perks = {
  // ===================== 전사 =====================
  w_skin:     { job: 'warrior', col: 0, tier: 1, name: '강철 피부', icon: '🪨', maxRank: 3, stats: { def: 3 }, desc: '랭크당 방어력 +3' },
  w_wall:     { job: 'warrior', col: 0, tier: 2, name: '철벽의 수호자', icon: '📯', maxRank: 1, minLevel: 4, requires: [{ id: 'w_skin', rank: 2 }], unlockSkill: 'war_cry', desc: '스킬 [전투의 함성] 해금: 파티 전체 [철벽]' },
  w_undying:  { job: 'warrior', col: 0, tier: 3, name: '불굴', icon: '🔥', maxRank: 1, minLevel: 8, requires: [{ id: 'w_wall', rank: 1 }], bonus: { undying: 1 }, desc: '전투당 1회, 치명적인 피해를 받아도 체력 1로 버팀' },
  w_mastery:  { job: 'warrior', col: 1, tier: 1, name: '무기 숙련', icon: '⚔️', maxRank: 3, stats: { atk: 3 }, desc: '랭크당 공격력 +3' },
  w_whirl:    { job: 'warrior', col: 1, tier: 2, name: '회전베기', icon: '🌀', maxRank: 1, minLevel: 4, requires: [{ id: 'w_mastery', rank: 2 }], unlockSkill: 'whirlwind', desc: '스킬 [회전베기] 해금: 모든 적 공격' },
  w_berserk:  { job: 'warrior', col: 1, tier: 3, name: '광전사', icon: '😡', maxRank: 2, minLevel: 8, requires: [{ id: 'w_whirl', rank: 1 }], pct: { atk: 0.08 }, stats: { crit: 5 }, desc: '랭크당 공격력 +8%, 치명타 +5' },
  w_vigor:    { job: 'warrior', col: 2, tier: 1, name: '강인한 체력', icon: '💪', maxRank: 3, stats: { maxHp: 18 }, desc: '랭크당 최대 체력 +18' },
  w_gearcare: { job: 'warrior', col: 2, tier: 2, name: '장비 관리', icon: '🔧', maxRank: 2, minLevel: 4, requires: [{ id: 'w_vigor', rank: 1 }], bonus: { durabilitySave: 0.2, repairSafe: 0.15 }, desc: '랭크당 자신의 장비 내구도 소모 -20%, 수리 파괴 확률 -15% (상대값)' },
  w_second:   { job: 'warrior', col: 2, tier: 3, name: '재기의 숨결', icon: '🌬️', maxRank: 1, minLevel: 8, requires: [{ id: 'w_gearcare', rank: 1 }], bonus: { hpRegen: 0.05 }, desc: '전투 중 자기 턴마다 체력 5% 회복' },

  // ===================== 마법사 =====================
  m_fire:     { job: 'mage', col: 0, tier: 1, name: '화염 친화', icon: '🔥', maxRank: 3, stats: { mag: 3 }, bonus: { burnChance: 0.05 }, desc: '랭크당 마력 +3, 화상 확률 +5%' },
  m_inferno:  { job: 'mage', col: 0, tier: 2, name: '지옥불', icon: '🌋', maxRank: 1, minLevel: 4, requires: [{ id: 'm_fire', rank: 2 }], unlockSkill: 'inferno', desc: '스킬 [지옥불] 해금' },
  m_overload: { job: 'mage', col: 0, tier: 3, name: '마력 폭주', icon: '⚡', maxRank: 2, minLevel: 8, requires: [{ id: 'm_inferno', rank: 1 }], pct: { mag: 0.1 }, stats: { crit: 6 }, desc: '랭크당 마력 +10%, 치명타 +6' },
  m_flow:     { job: 'mage', col: 1, tier: 1, name: '마나 순환', icon: '🌀', maxRank: 3, stats: { maxSp: 10 }, desc: '랭크당 최대 스태미너 +10' },
  m_shield:   { job: 'mage', col: 1, tier: 2, name: '비전 보호막', icon: '🔮', maxRank: 1, minLevel: 4, requires: [{ id: 'm_flow', rank: 1 }], unlockSkill: 'arcane_shield', desc: '스킬 [비전 보호막] 해금: 파티 받는 피해 -30%' },
  m_ward:     { job: 'mage', col: 1, tier: 3, name: '마력 장벽', icon: '🧿', maxRank: 2, minLevel: 8, requires: [{ id: 'm_shield', rank: 1 }], stats: { resist: 10, def: 4 }, desc: '랭크당 저항 +10, 방어력 +4' },
  m_enchant:  { job: 'mage', col: 2, tier: 1, name: '부여술 숙련', icon: '📜', maxRank: 3, bonus: { enchantBonus: 0.12 }, desc: '랭크당 부여하는 마법 수치 +12%' },
  m_stone:    { job: 'mage', col: 2, tier: 2, name: '마석 절약', icon: '💎', maxRank: 2, minLevel: 4, requires: [{ id: 'm_enchant', rank: 1 }], bonus: { stoneSave: 0.25 }, desc: '랭크당 25% 확률로 마법석을 소모하지 않음' },
  m_double:   { job: 'mage', col: 2, tier: 3, name: '이중 부여', icon: '♊', maxRank: 1, minLevel: 8, requires: [{ id: 'm_stone', rank: 1 }], bonus: { extraEnchantSlot: 1 }, desc: '장비에 등급 한도보다 마법을 1개 더 부여 가능' },

  // ===================== 성녀 =====================
  s_heal:     { job: 'saint', col: 0, tier: 1, name: '치유 강화', icon: '💚', maxRank: 3, bonus: { healBonus: 0.12 }, desc: '랭크당 회복량 +12%' },
  s_mass:     { job: 'saint', col: 0, tier: 2, name: '광역 치유', icon: '💞', maxRank: 1, minLevel: 4, requires: [{ id: 's_heal', rank: 2 }], unlockSkill: 'mass_heal', desc: '스킬 [광역 치유] 해금' },
  s_miracle:  { job: 'saint', col: 0, tier: 3, name: '기적', icon: '🌠', maxRank: 2, minLevel: 8, requires: [{ id: 's_mass', rank: 1 }], bonus: { healBonus: 0.2 }, pct: { mag: 0.06 }, desc: '랭크당 회복량 +20%, 마력 +6%' },
  s_faith:    { job: 'saint', col: 1, tier: 1, name: '신앙심', icon: '🙏', maxRank: 3, stats: { mag: 2, maxSp: 5 }, desc: '랭크당 마력 +2, 최대 스태미너 +5' },
  s_bless:    { job: 'saint', col: 1, tier: 2, name: '축복', icon: '✨', maxRank: 1, minLevel: 4, requires: [{ id: 's_faith', rank: 1 }], unlockSkill: 'bless', desc: '스킬 [축복] 해금: 파티 지속 회복 + 공격 강화' },
  s_revive:   { job: 'saint', col: 1, tier: 3, name: '부활', icon: '🕊️', maxRank: 1, minLevel: 6, requires: [{ id: 's_bless', rank: 1 }], unlockSkill: 'revive', desc: '스킬 [부활] 해금: 쓰러진 아군 부활 (전투 밖에서도 가능)' },
  s_pure:     { job: 'saint', col: 2, tier: 1, name: '정화 숙련', icon: '💧', maxRank: 3, bonus: { craftSkill: 0.05 }, stats: { resist: 5 }, desc: '랭크당 물약 제작 실력 +5%, 저항 +5' },
  s_holy:     { job: 'saint', col: 2, tier: 2, name: '성수 제조', icon: '⛲', maxRank: 2, minLevel: 4, requires: [{ id: 's_pure', rank: 1 }], bonus: { ingredientSave: 0.15 }, desc: '랭크당 제작 시 15% 확률로 재료 절약' },
  s_aura:     { job: 'saint', col: 2, tier: 3, name: '신성한 가호', icon: '😇', maxRank: 1, minLevel: 8, requires: [{ id: 's_holy', rank: 1 }], bonus: { partyResist: 20 }, desc: '파티 전원 디버프 저항 +20 (성녀가 살아있는 동안)' },

  // ===================== 도적 =====================
  r_vital:    { job: 'rogue', col: 0, tier: 1, name: '급소 연구', icon: '🎯', maxRank: 3, stats: { crit: 4 }, desc: '랭크당 치명타 +4' },
  r_smoke:    { job: 'rogue', col: 0, tier: 2, name: '연막', icon: '🌫️', maxRank: 1, minLevel: 4, requires: [{ id: 'r_vital', rank: 2 }], unlockSkill: 'smoke', desc: '스킬 [연막] 해금: [그림자 은신]' },
  r_assassin: { job: 'rogue', col: 0, tier: 3, name: '암살자', icon: '🗡️', maxRank: 1, minLevel: 8, requires: [{ id: 'r_smoke', rank: 1 }], bonus: { critMult: 0.6 }, desc: '치명타 피해 160% → 220%' },
  r_poison:   { job: 'rogue', col: 1, tier: 1, name: '독 숙련', icon: '🧪', maxRank: 2, bonus: { poisonChance: 0.1 }, stats: { atk: 2 }, desc: '랭크당 중독 확률 +10%, 공격력 +2' },
  r_cloud:    { job: 'rogue', col: 1, tier: 2, name: '독 안개', icon: '☁️', maxRank: 1, minLevel: 4, requires: [{ id: 'r_poison', rank: 1 }], unlockSkill: 'poison_cloud', desc: '스킬 [독 안개] 해금' },
  r_venom:    { job: 'rogue', col: 1, tier: 3, name: '맹독', icon: '🐍', maxRank: 1, minLevel: 8, requires: [{ id: 'r_cloud', rank: 1 }], bonus: { poisonPotency: 1 }, desc: '자신이 건 중독 피해 2배' },
  r_treasure: { job: 'rogue', col: 2, tier: 1, name: '보물 사냥꾼', icon: '💰', maxRank: 3, bonus: { goldBonus: 0.15 }, desc: '랭크당 획득 골드 +15%' },
  r_detect:   { job: 'rogue', col: 2, tier: 2, name: '열쇠 탐지', icon: '🗝️', maxRank: 1, minLevel: 3, requires: [{ id: 'r_treasure', rank: 1 }], bonus: { detectKey: 1 }, desc: '던전 지도에서 숨겨진 열쇠 방의 위치가 보임' },
  r_lockpick: { job: 'rogue', col: 2, tier: 3, name: '자물쇠 따기 달인', icon: '🔓', maxRank: 1, minLevel: 6, requires: [{ id: 'r_detect', rank: 1 }], bonus: { lockpick: 1 }, desc: '보물 방에서 장비 1개 추가 획득' },

  // ===================== 음유시인 =====================
  b_voice:    { job: 'bard', col: 0, tier: 1, name: '우렁찬 목소리', icon: '🗣️', maxRank: 2, bonus: { buffDur: 1 }, desc: '랭크당 자신이 거는 버프 지속 +1턴' },
  b_haste:    { job: 'bard', col: 0, tier: 2, name: '질풍의 노래', icon: '💨', maxRank: 1, minLevel: 4, requires: [{ id: 'b_voice', rank: 1 }], unlockSkill: 'song_haste', desc: '스킬 [질풍의 노래] 해금' },
  b_epic:     { job: 'bard', col: 0, tier: 3, name: '영웅 서사시', icon: '📖', maxRank: 2, minLevel: 8, requires: [{ id: 'b_haste', rank: 1 }], pct: { mag: 0.08, maxHp: 0.06 }, stats: { resist: 5 }, desc: '랭크당 마력 +8%, 최대 체력 +6%, 저항 +5' },
  b_charm:    { job: 'bard', col: 1, tier: 1, name: '매혹', icon: '💘', maxRank: 3, stats: { mag: 3 }, desc: '랭크당 마력 +3' },
  b_lullaby:  { job: 'bard', col: 1, tier: 2, name: '자장가', icon: '💤', maxRank: 1, minLevel: 4, requires: [{ id: 'b_charm', rank: 2 }], unlockSkill: 'lullaby', desc: '스킬 [자장가] 해금: 적 전체 수면' },
  b_discord:  { job: 'bard', col: 1, tier: 3, name: '불협화음', icon: '📢', maxRank: 1, minLevel: 8, requires: [{ id: 'b_lullaby', rank: 1 }], unlockSkill: 'discord', desc: '스킬 [불협화음] 해금: 적 전체 피해 + 약화' },
  b_travel:   { job: 'bard', col: 2, tier: 1, name: '여행의 노래', icon: '🥾', maxRank: 3, bonus: { fatigueReduce: 0.1 }, desc: '랭크당 파티 피로 누적 -10%' },
  b_campfire: { job: 'bard', col: 2, tier: 2, name: '모닥불 이야기', icon: '🔥', maxRank: 2, minLevel: 4, requires: [{ id: 'b_travel', rank: 1 }], bonus: { campfire: 0.25 }, desc: '랭크당 휴식·수면 회복량 +25%' },
  b_gourmet:  { job: 'bard', col: 2, tier: 3, name: '미식가', icon: '🍽️', maxRank: 1, minLevel: 6, requires: [{ id: 'b_campfire', rank: 1 }], bonus: { cookSkill: 0.35 }, desc: '요리 실력 +35%' },

  // ===================== 연금술사 =====================
  a_bomb:     { job: 'alchemist', col: 0, tier: 1, name: '폭약 조합', icon: '💣', maxRank: 3, stats: { mag: 3 }, desc: '랭크당 마력 +3' },
  a_firebomb: { job: 'alchemist', col: 0, tier: 2, name: '화염병', icon: '🍾', maxRank: 1, minLevel: 4, requires: [{ id: 'a_bomb', rank: 2 }], unlockSkill: 'firebomb', desc: '스킬 [화염병] 해금' },
  a_chain:    { job: 'alchemist', col: 0, tier: 3, name: '연쇄 반응', icon: '⛓️', maxRank: 2, minLevel: 8, requires: [{ id: 'a_firebomb', rank: 1 }], pct: { mag: 0.1 }, bonus: { burnChance: 0.1 }, desc: '랭크당 마력 +10%, 화상 확률 +10%' },
  a_precise:  { job: 'alchemist', col: 1, tier: 1, name: '정밀 조제', icon: '⚖️', maxRank: 3, bonus: { craftSkill: 0.06 }, desc: '랭크당 물약 제작 실력 +6%' },
  a_saver:    { job: 'alchemist', col: 1, tier: 2, name: '재료 절약', icon: '♻️', maxRank: 2, minLevel: 4, requires: [{ id: 'a_precise', rank: 1 }], bonus: { ingredientSave: 0.15 }, desc: '랭크당 재료 절약 확률 +15%' },
  a_double:   { job: 'alchemist', col: 1, tier: 3, name: '이중 조제', icon: '🧪', maxRank: 1, minLevel: 8, requires: [{ id: 'a_saver', rank: 1 }], bonus: { doubleBrew: 0.35 }, desc: '물약 제작 성공 시 35% 확률로 2개 획득' },
  a_cook:     { job: 'alchemist', col: 2, tier: 1, name: '요리 연구', icon: '🍳', maxRank: 2, bonus: { cookSkill: 0.15 }, desc: '랭크당 요리 실력 +15%' },
  a_mist:     { job: 'alchemist', col: 2, tier: 2, name: '회복 연무', icon: '🌈', maxRank: 1, minLevel: 4, requires: [{ id: 'a_cook', rank: 1 }], unlockSkill: 'heal_mist', desc: '스킬 [회복 연무] 해금: 파티 전체 회복' },
  a_nutrition:{ job: 'alchemist', col: 2, tier: 3, name: '강화 영양학', icon: '🥗', maxRank: 1, minLevel: 6, requires: [{ id: 'a_mist', rank: 1 }], bonus: { foodBuffDur: 4 }, desc: '요리 버프 지속시간 +4방' },
};
