// 최종 능력치 계산: 기본 + 레벨 + 장비(파손 제외) + 특성 + 마법 + 퍽 + 상태효과
window.G = window.G || {};

G.stats = {
  PCT_KEYS: ['maxHp', 'maxSp', 'atk', 'def', 'mag', 'spd'],
  ALL_KEYS: ['maxHp', 'maxSp', 'atk', 'def', 'mag', 'spd', 'acc', 'crit', 'eva', 'resist', 'lifesteal'],
  LABEL: { maxHp: '최대 체력', maxSp: '최대 스태미너', atk: '공격력', def: '방어력', mag: '마력', spd: '속도', acc: '명중', crit: '치명타', eva: '회피', resist: '저항', lifesteal: '흡혈' },

  get(unit) { return unit.isEnemy ? this.enemy(unit) : this.member(unit); },

  // 장비 한 개가 주는 능력치 (내구도 25% 이하면 75%). 내구도 0(파손 직전)이어도 능력치는 유지
  itemStats(item) {
    const out = {};
    if (!item) return out;
    const base = DATA.equipment[item.baseId];
    const low = item.dur / item.maxDur <= 0.25 ? 0.75 : 1;
    for (const k in item.stats) out[k] = (out[k] || 0) + item.stats[k] * low;
    for (const t of (base.traits || [])) {
      const tr = DATA.traits[t];
      if (tr && tr.stats) for (const k in tr.stats) out[k] = (out[k] || 0) + tr.stats[k];
    }
    for (const e of item.enchants) {
      const def = DATA.enchants[e.id];
      if (def && def.stat) out[def.stat] = (out[def.stat] || 0) + e.value * low;
    }
    return out;
  },

  member(m) {
    const job = DATA.jobs[m.job];
    const lv = m.level - 1;
    const s = {
      maxHp: job.base.hp + job.growth.hp * lv,
      maxSp: job.base.sp + job.growth.sp * lv,
      atk: job.base.atk + job.growth.atk * lv,
      def: job.base.def + job.growth.def * lv,
      mag: job.base.mag + job.growth.mag * lv,
      spd: job.base.spd + job.growth.spd * lv,
      acc: 90 + (job.extra.acc || 0),
      crit: 5 + (job.extra.crit || 0),
      eva: 5 + (job.extra.eva || 0),
      resist: job.extra.resist || 0,
      lifesteal: 0,
    };
    const pct = {};
    const onHit = [];
    for (const slot in m.equip) {
      const item = m.equip[slot];
      if (!item) continue;
      const st = this.itemStats(item);
      for (const k in st) s[k] = (s[k] || 0) + st[k];
      for (const e of item.enchants) {
        const def = DATA.enchants[e.id];
        if (def && def.onHit) onHit.push({ id: def.onHit, chance: e.value / 100 });
      }
    }
    G.perks.applyStats(m, s, pct);
    // 성녀 [신성한 가호] 파티 저항
    if (G.state && G.state.party.includes(m.id)) s.resist += G.party.bonusMax('partyResist');
    this.applyStatuses(m.statuses, s, pct);
    this.finalize(s, pct);
    s.onHit = onHit;
    return s;
  },

  enemy(e) {
    const s = Object.assign({}, e.base);
    const pct = {};
    this.applyStatuses(e.statuses, s, pct);
    this.finalize(s, pct);
    s.onHit = [];
    return s;
  },

  applyStatuses(statuses, s, pct) {
    for (const st of statuses || []) {
      const def = DATA.status[st.id];
      if (!def || !def.mods) continue;
      for (const k in def.mods) {
        if (this.PCT_KEYS.includes(k)) pct[k] = (pct[k] || 0) + def.mods[k];
        else s[k] = (s[k] || 0) + def.mods[k];
      }
    }
  },

  finalize(s, pct) {
    for (const k of this.PCT_KEYS) s[k] = s[k] * (1 + (pct[k] || 0));
    for (const k of this.ALL_KEYS) s[k] = Math.round(s[k] || 0);
    s.maxHp = Math.max(1, s.maxHp); s.maxSp = Math.max(1, s.maxSp);
    s.atk = Math.max(1, s.atk); s.mag = Math.max(0, s.mag); s.def = Math.max(0, s.def); s.spd = Math.max(1, s.spd);
    s.crit = G.util.clamp(s.crit, 0, 100); s.eva = G.util.clamp(s.eva, 0, 75); s.resist = G.util.clamp(s.resist, 0, 90);
  },
};
