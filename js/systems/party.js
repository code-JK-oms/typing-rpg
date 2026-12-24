// 파티 / 동료 / 성장
window.G = window.G || {};

G.party = {
  NAMES: ['아린', '벨로', '카이렌', '도윤', '엘리스', '하람', '루카', '세라', '미르', '테오', '이솔', '라온', '브란', '시엘', '노아', '유나',
    '카스', '리엔', '다온', '에반', '솔비', '하린', '로웰', '피아', '진', '모르간', '이안', '나래', '그렌', '오린'],

  createMember(jobId, level, name, hero = false) {
    const m = {
      id: G.util.uid('m'), name: name || G.rng.pick(this.NAMES), job: jobId, hero,
      level: 1, xp: 0, perks: {}, perkPoints: 0,
      equip: { weapon: null, armor: null, accessory: null },
      statuses: [], downed: false, hp: 1, sp: 1,
    };
    for (let i = 1; i < level; i++) { m.level++; m.perkPoints++; }
    for (const baseId of DATA.jobs[jobId].startGear || []) {
      const item = G.items.generate(Math.max(1, level - 1), { baseId, rarity: 'common' });
      m.equip[item.slot] = item;
    }
    const s = G.stats.member(m);
    m.hp = s.maxHp; m.sp = s.maxSp;
    return m;
  },

  get(id) { return G.state.roster[id]; },
  active() { return G.state.party.map(id => G.state.roster[id]).filter(Boolean); },
  alive() { return this.active().filter(m => !m.downed); },
  bench() { return Object.values(G.state.roster).filter(m => !G.state.party.includes(m.id)); },
  hasJob(jobId) { return this.alive().find(m => m.job === jobId) || null; },
  avgLevel() { const a = this.active(); return a.length ? a.reduce((s, m) => s + m.level, 0) / a.length : 1; },
  maxLevel() { return Math.max(1, ...Object.values(G.state.roster).map(m => m.level)); },

  // 살아있는 파티원 중 가장 높은 보너스
  bonusMax(key) {
    let v = 0;
    for (const m of this.alive()) v = Math.max(v, G.perks.bonus(m, key));
    return v;
  },

  xpToNext(level) { return Math.round(30 * Math.pow(level, 1.7)); },

  gainXp(m, amount) {
    const msgs = [];
    if (m.level >= G.MAX_LEVEL) return msgs;
    m.xp += Math.round(amount);
    while (m.level < G.MAX_LEVEL && m.xp >= this.xpToNext(m.level)) {
      m.xp -= this.xpToNext(m.level);
      const before = G.stats.member(m);
      m.level++; m.perkPoints++;
      const after = G.stats.member(m);
      if (!m.downed) { m.hp += after.maxHp - before.maxHp; m.sp += after.maxSp - before.maxSp; }
      msgs.push(`🎉 ${m.name} 레벨 업! (Lv ${m.level}, 퍽 포인트 +1)`);
    }
    this.clampVitals(m);
    return msgs;
  },

  clampVitals(m) {
    const s = G.stats.member(m);
    m.hp = G.util.clamp(Math.round(m.hp), m.downed ? 0 : 1, s.maxHp);
    m.sp = G.util.clamp(Math.round(m.sp), 0, s.maxSp);
    if (m.downed) m.hp = 0;
  },

  heal(m, amount) {
    if (m.downed) return 0;
    const s = G.stats.member(m);
    const before = m.hp;
    m.hp = Math.min(s.maxHp, m.hp + Math.round(amount));
    return m.hp - before;
  },
  restoreSp(m, amount) {
    if (m.downed) return 0;
    const s = G.stats.member(m);
    const before = m.sp;
    m.sp = Math.min(s.maxSp, m.sp + Math.round(amount));
    return m.sp - before;
  },
  revive(m, pct) {
    if (!m.downed) return false;
    m.downed = false;
    m.hp = Math.max(1, Math.round(G.stats.member(m).maxHp * pct));
    m.statuses = m.statuses.filter(s => DATA.status[s.id].unit !== 'turn');
    return true;
  },
  fullRestore(m) {
    m.downed = false;
    const s = G.stats.member(m);
    m.hp = s.maxHp; m.sp = s.maxSp;
  },

  // ---------------- 피로도 ----------------
  addFatigue(n) {
    const st = G.state;
    if (n > 0) {
      let reduce = this.bonusMax('fatigueReduce');
      if (this.alive().some(m => m.statuses.some(s => DATA.status[s.id].fatigueReduce))) reduce += 0.5;
      n = n * Math.max(0.2, 1 - reduce);
    }
    st.fatigue = G.util.clamp(st.fatigue + n, 0, 100);
    if (st.fatigue >= 100) {
      let applied = false;
      for (const m of this.active()) if (!G.status.has(m, 'exhausted')) { G.status.apply(m, 'exhausted', { force: true }); applied = true; }
      return applied ? '😵 피로가 한계에 달했다! 파티 전원이 [탈진] 상태가 되었다.' : null;
    }
    return null;
  },
  fatigueTier() {
    const f = G.state.fatigue;
    return f >= 100 ? 3 : f >= 80 ? 2 : f >= 50 ? 1 : 0;
  },

  // ---------------- 여관 ----------------
  hireCost(jobId, level) { return Math.round(DATA.jobs[jobId].hireCost * (1 + (level - 1) * 0.6)); },

  refreshTavern() {
    const lv = Math.max(1, this.maxLevel() - 1);
    G.state.tavern = G.jobIds().map(job => ({ job, level: lv, name: G.rng.pick(this.NAMES) }));
  },

  hire(index) {
    const c = G.state.tavern[index];
    if (!c) return '후보가 없습니다';
    const cost = this.hireCost(c.job, c.level);
    if (G.state.gold < cost) return '골드가 부족합니다';
    G.state.gold -= cost;
    const m = this.createMember(c.job, c.level, c.name);
    G.state.roster[m.id] = m;
    if (G.state.party.length < G.MAX_PARTY) G.state.party.push(m.id);
    G.state.tavern.splice(index, 1);
    return null;
  },

  dismiss(id) {
    const m = this.get(id);
    if (!m || m.hero) return false;
    for (const slot in m.equip) if (m.equip[slot]) { G.state.inventory.push(m.equip[slot]); m.equip[slot] = null; }
    delete G.state.roster[id];
    G.state.party = G.state.party.filter(x => x !== id);
    return true;
  },

  toggleActive(id) {
    const st = G.state;
    if (st.party.includes(id)) {
      if (st.party.length <= 1) return '파티에 최소 1명은 있어야 합니다';
      st.party = st.party.filter(x => x !== id);
    } else {
      if (st.party.length >= G.MAX_PARTY) return `파티는 최대 ${G.MAX_PARTY}명입니다`;
      st.party.push(id);
    }
    return null;
  },
};
