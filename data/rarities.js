// =============================================================
// 아이템 등급 (왼쪽 → 오른쪽으로 갈수록 희귀)
//  weight   : 기본 드롭 가중치 (낮을수록 잘 안 나옴)
//  minLevel : 이 레벨 이상의 몬스터/장소에서만 드롭됨
//  enchants : [최소, 최대] 부여 마법 개수
//  statMult : 기본 능력치 배율
// =============================================================
window.DATA = window.DATA || {};

DATA.rarities = [
  { id: 'common',    name: '일반', color: '#b8b8b8', weight: 600, minLevel: 1,  enchants: [0, 0], statMult: 1.00, priceMult: 1 },
  { id: 'uncommon',  name: '희귀', color: '#5cc85c', weight: 260, minLevel: 1,  enchants: [0, 1], statMult: 1.15, priceMult: 2 },
  { id: 'rare',      name: '레어', color: '#4a9dff', weight: 110, minLevel: 4,  enchants: [1, 1], statMult: 1.30, priceMult: 4 },
  { id: 'epic',      name: '영웅', color: '#b65cff', weight: 40,  minLevel: 8,  enchants: [1, 2], statMult: 1.50, priceMult: 8 },
  { id: 'legendary', name: '전설', color: '#ff9f1a', weight: 13,  minLevel: 12, enchants: [2, 3], statMult: 1.75, priceMult: 16 },
  { id: 'mythic',    name: '신화', color: '#ff4d6a', weight: 4,   minLevel: 16, enchants: [3, 4], statMult: 2.10, priceMult: 32 },
];
