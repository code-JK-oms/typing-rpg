// 게임 상태 생성
window.G = window.G || {};

G.state = null;
G.MAX_PARTY = 4;
G.MAX_LEVEL = 30;

G.newGame = function (heroName, jobId) {
  G.state = {
    version: 1,
    created: Date.now(),
    gold: 200,
    day: 1,
    roster: {},           // 고용한 모든 동료 (id → member)
    party: [],            // 현재 파티 (member id 배열, 최대 4)
    inventory: [],        // { kind:'stack', id, qty } | 장비 인스턴스 { kind:'equip', ... }
    keys: {},             // 던전id → true (열쇠 획득)
    cleared: {},          // 던전id → 보스 처치 횟수
    unlocked: { d1: true },
    fatigue: 0,           // 파티 피로도 0~100
    location: 'town',     // 'town' | 'dungeon'
    run: null,            // 진행 중인 던전 탐험
    tavern: [],           // 여관 고용 후보
    shopEquip: [],        // 상점 장비 진열
    stats: { kills: 0, battles: 0, deaths: 0, cooked: 0, brewed: 0, repaired: 0 },
    finished: false,
  };
  const hero = G.party.createMember(jobId, 1, heroName || '주인공', true);
  G.state.roster[hero.id] = hero;
  G.state.party.push(hero.id);

  const start = { hp_potion: 3, antidote: 1, bandage: 1, repair_kit: 2, meat: 2, vegetable: 2, herb: 3, bottle: 2, mushroom: 2 };
  for (const id in start) G.items.add(id, start[id]);

  G.party.refreshTavern();
  G.town.refreshShop();
  return G.state;
};

// 데이터에 존재하는 직업 목록 (직업 추가/삭제 자동 반영)
G.jobIds = function () { return Object.keys(DATA.jobs); };
