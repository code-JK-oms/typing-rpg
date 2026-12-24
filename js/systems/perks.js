// 퍽 스킬 트리
window.G = window.G || {};

G.perks = {
  forJob(jobId) {
    return Object.entries(DATA.perks).filter(([, p]) => p.job === jobId).map(([id, p]) => Object.assign({ id }, p));
  },
  rank(m, id) { return m.perks[id] || 0; },

  // 배울 수 없는 이유 (없으면 null)
  blocker(m, id) {
    const p = DATA.perks[id];
    if (!p || p.job !== m.job) return '다른 직업의 퍽';
    if (this.rank(m, id) >= p.maxRank) return '최대 랭크';
    if (p.minLevel && m.level < p.minLevel) return `레벨 ${p.minLevel} 필요`;
    for (const r of p.requires || []) {
      if (this.rank(m, r.id) < r.rank) return `[${DATA.perks[r.id].name}] ${r.rank}랭크 필요`;
    }
    if (m.perkPoints < 1) return '퍽 포인트 부족';
    return null;
  },
  // 선행 조건만 확인 (포인트 무관) → 트리에서 '해금 가능' 표시용
  prereqMet(m, id) {
    const p = DATA.perks[id];
    if (p.minLevel && m.level < p.minLevel) return false;
    return (p.requires || []).every(r => this.rank(m, r.id) >= r.rank);
  },
  learn(m, id) {
    if (this.blocker(m, id)) return false;
    m.perks[id] = this.rank(m, id) + 1;
    m.perkPoints--;
    G.party.clampVitals(m);
    return true;
  },
  reset(m) {
    let spent = 0;
    for (const id in m.perks) spent += m.perks[id];
    m.perks = {};
    m.perkPoints += spent;
    G.party.clampVitals(m);
    return spent;
  },

  applyStats(m, s, pct) {
    for (const id in m.perks) {
      const p = DATA.perks[id]; const rank = m.perks[id];
      if (!p || p.job !== m.job) continue;
      if (p.stats) for (const k in p.stats) s[k] = (s[k] || 0) + p.stats[k] * rank;
      if (p.pct) for (const k in p.pct) pct[k] = (pct[k] || 0) + p.pct[k] * rank;
    }
  },

  // 특수 보너스 합계 (직업 고유 passive 포함)
  bonus(m, key) {
    let v = (DATA.jobs[m.job].passive || {})[key] || 0;
    for (const id in m.perks) {
      const p = DATA.perks[id];
      if (p && p.job === m.job && p.bonus && p.bonus[key]) v += p.bonus[key] * m.perks[id];
    }
    return v;
  },

  skills(m) {
    const list = DATA.jobs[m.job].skills.slice();
    for (const id in m.perks) {
      const p = DATA.perks[id];
      if (p && p.job === m.job && p.unlockSkill && !list.includes(p.unlockSkill)) list.push(p.unlockSkill);
    }
    return list.filter(id => DATA.skills[id]);
  },
};
