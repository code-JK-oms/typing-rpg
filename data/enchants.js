// =============================================================
// 부여 마법 (인챈트)
//  slots     : 붙을 수 있는 장비 부위
//  stat      : 올려주는 능력치 (value 만큼)
//  onHit     : 공격 시 value% 확률로 거는 디버프
//  value     : base + perRarity × 등급순번(0~5) + perLevel × 아이템 레벨
//  unit      : 표시용 단위
// =============================================================
window.DATA = window.DATA || {};

DATA.enchants = {
  might:     { name: '힘의', icon: '💪', slots: ['weapon', 'accessory'], stat: 'atk', base: 2, perRarity: 1.5, perLevel: 0.5, unit: '', desc: '공격력 +{v}' },
  sorcery:   { name: '마력의', icon: '🔮', slots: ['weapon', 'accessory', 'armor'], stat: 'mag', base: 2, perRarity: 1.5, perLevel: 0.5, unit: '', desc: '마력 +{v}' },
  guard:     { name: '수호의', icon: '🛡️', slots: ['armor', 'accessory'], stat: 'def', base: 2, perRarity: 1.2, perLevel: 0.4, unit: '', desc: '방어력 +{v}' },
  life:      { name: '생명의', icon: '❤️', slots: ['armor', 'accessory'], stat: 'maxHp', base: 10, perRarity: 6, perLevel: 2, unit: '', desc: '최대 체력 +{v}' },
  vigor:     { name: '활력의', icon: '🔋', slots: ['armor', 'accessory', 'weapon'], stat: 'maxSp', base: 6, perRarity: 3, perLevel: 0.8, unit: '', desc: '최대 스태미너 +{v}' },
  swift:     { name: '신속의', icon: '👟', slots: ['armor', 'accessory'], stat: 'spd', base: 1, perRarity: 0.8, perLevel: 0.15, unit: '', desc: '속도 +{v}' },
  keen:      { name: '예리한', icon: '🎯', slots: ['weapon', 'accessory'], stat: 'crit', base: 3, perRarity: 1.5, perLevel: 0.1, unit: '%', desc: '치명타 +{v}' },
  precise:   { name: '정확한', icon: '👁️', slots: ['weapon'], stat: 'acc', base: 4, perRarity: 1.5, perLevel: 0.1, unit: '', desc: '명중 +{v}' },
  evasion:   { name: '바람의', icon: '🍃', slots: ['armor', 'accessory'], stat: 'eva', base: 3, perRarity: 1.2, perLevel: 0.1, unit: '', desc: '회피 +{v}' },
  warding:   { name: '정화 저항의', icon: '🧿', slots: ['armor', 'accessory'], stat: 'resist', base: 5, perRarity: 2.5, perLevel: 0.2, unit: '', desc: '디버프 저항 +{v}' },
  leech:     { name: '흡혈의', icon: '🩸', slots: ['weapon'], stat: 'lifesteal', base: 3, perRarity: 1.5, perLevel: 0.05, unit: '%', desc: '피해량의 {v}% 회복' },
  flame:     { name: '화염의', icon: '🔥', slots: ['weapon'], onHit: 'burn', base: 8, perRarity: 3, perLevel: 0.2, unit: '%', desc: '공격 시 {v}% 확률로 화상' },
  venom:     { name: '맹독의', icon: '☠️', slots: ['weapon'], onHit: 'poison', base: 10, perRarity: 3, perLevel: 0.2, unit: '%', desc: '공격 시 {v}% 확률로 중독' },
  thunder:   { name: '뇌전의', icon: '⚡', slots: ['weapon'], onHit: 'stun', base: 4, perRarity: 1.5, perLevel: 0.1, unit: '%', desc: '공격 시 {v}% 확률로 기절' },
  frost:     { name: '서리의', icon: '❄️', slots: ['weapon'], onHit: 'slow', base: 10, perRarity: 3, perLevel: 0.2, unit: '%', desc: '공격 시 {v}% 확률로 둔화' },
  durable:   { name: '불멸의', icon: '⚒️', slots: ['weapon', 'armor', 'accessory'], wearReduce: true, base: 10, perRarity: 5, perLevel: 0.3, unit: '%', desc: '이 장비 내구도 소모 -{v}%' },
};
