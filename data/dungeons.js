// =============================================================
// 던전 & 이벤트 방
//  rows      : 지도 층(줄) 수. 0번 줄 = 입구, 마지막 줄 = 보스
//  monsters  : 일반 전투에 나오는 몬스터 / elites: 정예 / boss: 보스
//  unlocks   : 보스를 처치하면 열리는 다음 던전
//  final     : 최종 던전 (requiresKeys 의 열쇠를 모두 모아야 입장)
// =============================================================
window.DATA = window.DATA || {};

DATA.dungeons = {
  d1: { name: '고블린 동굴', icon: '🕳️', order: 1, minLevel: 1, maxLevel: 5, rows: 10, color: '#6b8e3d',
    desc: '마을 근처의 축축한 동굴. 고블린 무리가 약탈품을 쌓아두고 있다.',
    monsters: ['slime', 'goblin', 'wolf', 'spider'], elites: ['goblin_chief'], boss: 'goblin_king', keyName: '이끼 낀 청동 열쇠', unlocks: 'd2' },
  d2: { name: '버려진 광산', icon: '⛏️', order: 2, minLevel: 5, maxLevel: 9, rows: 11, color: '#8a6d4b',
    desc: '사고로 폐쇄된 광산. 죽은 광부들이 아직도 곡괭이를 휘두른다.',
    monsters: ['bat', 'skeleton', 'kobold', 'rock_golem'], elites: ['foreman_ghost'], boss: 'abyss_golem', keyName: '수정 박힌 철 열쇠', unlocks: 'd3' },
  d3: { name: '저주받은 늪', icon: '🌫️', order: 3, minLevel: 9, maxLevel: 13, rows: 12, color: '#4b7a6d',
    desc: '안개와 독기로 가득한 늪. 저주에 대비하지 않으면 살아 돌아오기 어렵다.',
    monsters: ['toad', 'lizardman', 'wraith', 'troll'], elites: ['swamp_witch'], boss: 'hydra', keyName: '뱀 문양의 은 열쇠', unlocks: 'd4' },
  d4: { name: '화염 요새', icon: '🏰', order: 4, minLevel: 13, maxLevel: 17, rows: 12, color: '#b0472e',
    desc: '용암 위에 세워진 요새. 화상에 대비한 연고를 챙기자.',
    monsters: ['fire_imp', 'hellhound', 'dark_knight', 'fire_mage'], elites: ['flame_general'], boss: 'ignis', keyName: '불타는 황금 열쇠', unlocks: null },
  final: { name: '공허의 성채', icon: '🌌', order: 5, minLevel: 18, maxLevel: 22, rows: 13, color: '#5a3d8a', final: true,
    requiresKeys: ['d1', 'd2', 'd3', 'd4'],
    desc: '네 개의 열쇠로만 열리는 차원의 틈. 모든 것의 끝, 공허의 왕이 기다린다.',
    monsters: ['void_shade', 'void_knight', 'fallen_angel', 'abomination'], elites: ['void_herald'], boss: 'void_king', unlocks: null },
};

// 방 종류 표시
DATA.roomTypes = {
  start:    { name: '입구', icon: '🚪' },
  battle:   { name: '전투', icon: '⚔️' },
  elite:    { name: '정예', icon: '💀' },
  treasure: { name: '보물', icon: '💰' },
  event:    { name: '미지', icon: '❔' },
  safe:     { name: '안전구역', icon: '🏕️' },
  key:      { name: '숨겨진 방', icon: '🗝️' },
  boss:     { name: '보스', icon: '👑' },
};

// =============================================================
// 이벤트 방 (선택지)
//  choices(ctx) : 선택지 목록을 돌려주는 함수
//    { text, req: { job } 또는 { item }, run(ctx) }
//  ctx 도우미: has(job), randomMember(), damage(m, 비율), healAll(비율), status(m, id),
//             give(id, 개수), giveEquip(보너스), gold(n), fatigue(n), take(id, n), combat([...]), xp(n), log(문장)
// =============================================================
DATA.events = {
  spring: {
    name: '신비한 샘물', icon: '⛲', text: '희미하게 빛나는 샘물이 솟아오르고 있다. 물맛이 좋아 보이지만… 왠지 수상하다.',
    choices: () => [
      { text: '물을 마신다', run(ctx) {
        if (ctx.chance(0.6)) { ctx.healAll(0.3, 0.3); ctx.log('상쾌한 물이 파티의 기운을 북돋는다. (체력·스태미너 30% 회복)'); }
        else { const m = ctx.randomMember(); ctx.status(m, 'poison'); ctx.log(`${m.name}이(가) 물을 마시고 배를 움켜쥔다!`); }
      } },
      { text: '[성녀] 샘물을 정화하고 마신다', req: { job: 'saint' }, run(ctx) {
        ctx.healAll(0.45, 0.45); ctx.party.forEach(m => G.status.cleanse(m, ['poison', 'food_poison']));
        ctx.log('성녀가 샘물을 정화했다. 파티 전원이 회복하고 중독이 사라졌다.');
      } },
      { text: '빈 병에 담아간다', req: { item: 'bottle' }, run(ctx) {
        ctx.take('bottle', 1);
        if (ctx.chance(0.6)) { ctx.give('hp_potion', 1); ctx.log('샘물이 체력 물약이 되었다!'); } else ctx.log('병 속의 물이 금세 탁해졌다…');
      } },
      { text: '그냥 지나간다', run(ctx) { ctx.log('수상한 물은 마시지 않기로 했다.'); } },
    ],
  },
  trap: {
    name: '함정 복도', icon: '🪤', text: '바닥 곳곳에 이상한 돌판이 깔린 좁은 복도. 벽에는 작은 구멍들이 나 있다.',
    choices: () => [
      { text: '조심스럽게 지나간다', run(ctx) {
        if (ctx.chance(0.5)) ctx.log('무사히 복도를 통과했다.');
        else { const m = ctx.randomMember(); ctx.damage(m, 0.15); ctx.status(m, 'bleed'); ctx.log(`화살이 날아와 ${m.name}에게 꽂혔다! (출혈)`); }
      } },
      { text: '[도적] 함정을 해체한다', req: { job: 'rogue' }, run(ctx) {
        ctx.give('cloth', ctx.int(1, 2)); ctx.give('essence', 1); ctx.gold(ctx.int(15, 30) * ctx.tier);
        ctx.log('도적이 함정을 해체하고 숨겨진 부품까지 챙겼다.');
      } },
      { text: '전력으로 뛰어서 통과한다 (피로 +12)', run(ctx) {
        ctx.fatigue(12);
        if (ctx.chance(0.2)) { const m = ctx.randomMember(); ctx.damage(m, 0.1); ctx.log(`${m.name}이(가) 화살에 스쳤다.`); }
        else ctx.log('숨을 헐떡이며 복도를 빠져나왔다.');
      } },
    ],
  },
  merchant: {
    name: '떠돌이 상인', icon: '🧳', text: '"이런 곳에서 손님이라니! 좋은 물건 있습니다요." 커다란 짐을 진 상인이 손을 비빈다.',
    init(ctx) { ctx.state.stock = G.rng.shuffle(['hp_potion', 'sp_potion', 'antidote', 'bandage', 'burn_salve', 'holy_water', 'energy_tonic', 'repair_kit', 'magic_stone', 'revive_feather', 'panacea']).slice(0, 4); },
    choices: (ctx) => [
      ...ctx.state.stock.map((id, i) => {
        const it = DATA.items[id]; const price = Math.round(it.price * 1.3);
        return { text: `${it.icon} ${it.name} 구매 (${price}G)`, run(c) {
          if (G.state.gold < price) { c.log('골드가 부족하다.'); c.stay(); return; }
          G.state.gold -= price; c.give(id, 1); c.state.stock.splice(i, 1); c.log(`${it.name}을(를) 구매했다.`); c.stay();
        } };
      }),
      { text: '떠난다', run(ctx) { ctx.log('"또 만납시다요!"'); } },
    ],
  },
  camp: {
    name: '버려진 야영지', icon: '🏕️', text: '누군가 급하게 떠난 듯한 야영지. 짐 꾸러미가 흩어져 있다.',
    choices: () => [
      { text: '짐을 뒤져본다', run(ctx) {
        if (ctx.chance(0.7)) {
          const pool = ['meat', 'vegetable', 'mushroom', 'fish', 'spice', 'herb', 'bottle'];
          for (let i = 0; i < ctx.int(2, 3); i++) ctx.give(ctx.pick(pool), 1);
          ctx.log('쓸만한 재료를 찾았다.');
        } else { ctx.log('짐 속에 숨어 있던 몬스터가 튀어나왔다!'); ctx.combat(); }
      } },
      { text: '불을 피우고 잠시 쉰다 (피로 -10)', run(ctx) {
        ctx.fatigue(-10);
        if (ctx.chance(0.25)) { ctx.log('연기를 보고 몬스터가 몰려왔다!'); ctx.combat(); }
        else ctx.log('잠시 숨을 돌렸다.');
      } },
      { text: '지나간다', run(ctx) { ctx.log('야영지를 뒤로했다.'); } },
    ],
  },
  altar: {
    name: '수상한 제단', icon: '🗿', text: '검붉은 얼룩이 묻은 석조 제단. 제단 위에는 무언가 바쳐져 있다.',
    choices: () => [
      { text: '기도를 올린다', run(ctx) {
        if (ctx.chance(0.45)) { ctx.giveEquip(1); ctx.log('제단이 빛나며 장비 하나를 내려주었다!'); }
        else { const m = ctx.randomMember(); ctx.status(m, 'curse'); ctx.log(`음산한 목소리와 함께 ${m.name}이(가) 저주에 걸렸다!`); }
      } },
      { text: '[성녀] 축복을 청한다', req: { job: 'saint' }, run(ctx) {
        ctx.healAll(1, 0.5); ctx.giveEquip(1); ctx.log('성녀의 기도에 제단이 정화되며 축복과 장비를 내려주었다.');
      } },
      { text: '[전사] 제단을 부순다', req: { job: 'warrior' }, run(ctx) {
        ctx.give('essence', 2); if (ctx.chance(0.4)) ctx.give('glowdust', 1); ctx.fatigue(5);
        ctx.log('전사가 제단을 산산조각 냈다. 안에서 정수가 흘러나왔다.');
      } },
      { text: '건드리지 않는다', run(ctx) { ctx.log('제단을 지나쳤다.'); } },
    ],
  },
  wounded: {
    name: '부상당한 모험가', icon: '🤕', text: '피투성이 모험가가 벽에 기대어 있다. "도… 도와주시오…"',
    choices: () => [
      { text: '[성녀] 치료해준다', req: { job: 'saint' }, run(ctx) {
        ctx.gold(ctx.int(30, 50) * ctx.tier); ctx.giveEquip(0); ctx.xp(15 * ctx.tier);
        ctx.log('"은혜는 잊지 않겠소!" 모험가가 사례금과 장비를 건넸다.');
      } },
      { text: '체력 물약을 준다', req: { item: 'hp_potion' }, run(ctx) {
        ctx.take('hp_potion', 1); ctx.gold(ctx.int(40, 70) * ctx.tier); if (ctx.chance(0.5)) ctx.giveEquip(0);
        ctx.log('모험가가 고마워하며 사례금을 건넸다.');
      } },
      { text: '모른 척 지나간다', run(ctx) { ctx.log('뒤에서 신음 소리가 들렸다…'); } },
    ],
  },
  mushrooms: {
    name: '버섯 군락', icon: '🍄', text: '형형색색의 버섯이 동굴 벽을 뒤덮고 있다.',
    choices: () => [
      { text: '버섯을 채집한다', run(ctx) {
        ctx.give('mushroom', ctx.int(2, 4));
        if (ctx.chance(0.3)) { const m = ctx.randomMember(); ctx.status(m, 'poison'); ctx.log(`포자가 터졌다! ${m.name}이(가) 중독되었다.`); }
        else ctx.log('버섯을 잔뜩 땄다.');
      } },
      { text: '[연금술사] 안전하게 골라 채집한다', req: { job: 'alchemist' }, run(ctx) {
        ctx.give('mushroom', ctx.int(3, 5)); ctx.give('herb', ctx.int(1, 3));
        ctx.log('연금술사가 독버섯을 골라내고 좋은 것만 챙겼다.');
      } },
      { text: '지나간다', run(ctx) { ctx.log('버섯은 그냥 두기로 했다.'); } },
    ],
  },
  library: {
    name: '낡은 서재', icon: '📚', text: '먼지 쌓인 책장이 늘어선 방. 고대 문자가 적힌 책들이 보인다.',
    choices: () => [
      { text: '[마법사] 고서를 해독한다', req: { job: 'mage' }, run(ctx) {
        ctx.xp(25 * ctx.tier); if (ctx.chance(0.4)) ctx.give('magic_stone', 1);
        ctx.log('마법사가 고대의 지식을 해독했다. 파티 전원이 경험치를 얻었다.');
      } },
      { text: '책장을 뒤적인다', run(ctx) {
        if (ctx.chance(0.2)) { ctx.give('magic_stone', 1); ctx.log('책 사이에 마법석이 숨겨져 있었다!'); }
        else if (ctx.chance(0.5)) { ctx.gold(ctx.int(10, 25) * ctx.tier); ctx.log('책갈피 대신 끼워진 금화를 찾았다.'); }
        else { ctx.fatigue(5); ctx.log('먼지만 잔뜩 마셨다. (피로 +5)'); }
      } },
      { text: '지나간다', run(ctx) { ctx.log('서재를 나섰다.'); } },
    ],
  },
  pond: {
    name: '지하 호수', icon: '🎣', text: '맑은 지하 호수에 물고기가 헤엄치고 있다.',
    choices: () => [
      { text: '낚시를 한다 (피로 +5)', run(ctx) {
        ctx.fatigue(5); const n = ctx.int(1, 3); ctx.give('fish', n); ctx.log(`물고기를 ${n}마리 낚았다!`);
      } },
      { text: '물을 길어 쉰다', run(ctx) { ctx.healAll(0, 0.25); ctx.log('시원한 물로 목을 축였다. (스태미너 25% 회복)'); } },
      { text: '지나간다', run(ctx) { ctx.log('호수를 지나쳤다.'); } },
    ],
  },
};
