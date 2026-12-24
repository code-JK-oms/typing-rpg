// 버프 / 디버프 처리
window.G = window.G || {};

G.status = {
  has(unit, id) { return unit.statuses.some(s => s.id === id); },
  get(unit, id) { return unit.statuses.find(s => s.id === id); },

  // 버프를 이 직업이 걸 수 있는가
  canGrant(jobId, id) { const d = DATA.status[id]; return !!d && (d.grantedBy || []).includes(jobId); },

  // opts: dur, potency, force(저항 무시), source(시전자 member)
  apply(unit, id, opts = {}) {
    const def = DATA.status[id];
    if (!def || unit.downed || (unit.isEnemy && unit.hp <= 0)) return false;
    if (def.type === 'buff' && opts.source && !opts.source.isEnemy && !this.canGrant(opts.source.job, id)) return false;
    if (def.type === 'debuff' && !opts.force) {
      const resist = G.stats.get(unit).resist;
      if (G.rng.chance(resist / 100)) return false;
    }
    const dur = def.unit === 'persist' ? null : (opts.dur || def.dur);
    const ex = this.get(unit, id);
    if (ex) {
      if (dur !== null) ex.dur = Math.max(ex.dur || 0, dur);
      ex.potency = Math.max(ex.potency || 1, opts.potency || 1);
    } else {
      unit.statuses.push({ id, dur, potency: opts.potency || 1 });
    }
    if (!unit.isEnemy) G.party.clampVitals(unit);
    return true;
  },

  remove(unit, id) {
    const before = unit.statuses.length;
    unit.statuses = unit.statuses.filter(s => s.id !== id);
    return unit.statuses.length !== before;
  },

  // ids: 'all'(탈진 제외 모든 디버프) 또는 배열. 해제된 id 목록 반환
  cleanse(unit, ids) {
    const removed = [];
    unit.statuses = unit.statuses.filter(s => {
      const def = DATA.status[s.id];
      if (def.type !== 'debuff') return true;
      const hit = ids === 'all' ? s.id !== 'exhausted' : ids.includes(s.id);
      if (hit) removed.push(s.id);
      return !hit;
    });
    if (!unit.isEnemy && removed.length) G.party.clampVitals(unit);
    return removed;
  },

  debuffs(unit) { return unit.statuses.filter(s => DATA.status[s.id].type === 'debuff'); },

  // [침묵] 이면 스킬 사용 불가
  canUseSkills(unit) { return !unit.statuses.some(s => DATA.status[s.id].noSkills); },
  // [공포] 등: 행동 실패 판정 (true = 이번 행동 실패)
  actionFails(unit) {
    let p = 0;
    for (const s of unit.statuses) p = Math.max(p, DATA.status[s.id].failChance || 0);
    return p > 0 && G.rng.chance(p);
  },
  // [반격 자세] 발동 확률 (전투 시스템이 피격 후 호출)
  counterChance(unit) {
    let p = 0;
    for (const s of unit.statuses) p = Math.max(p, DATA.status[s.id].counter || 0);
    return p;
  },

  // 해제 방법 설명
  cureText(id) {
    const c = DATA.status[id].curedBy;
    if (!c) return '';
    const parts = [];
    const jobs = (c.jobs || []).filter(j => DATA.jobs[j]).map(j => DATA.jobs[j].name);
    if (jobs.length) parts.push('직업: ' + jobs.join(', '));
    const items = (c.items || []).filter(i => DATA.items[i]).map(i => DATA.items[i].name);
    if (items.length) parts.push('아이템: ' + items.join(', '));
    if (c.sleep) parts.push('안전구역/여관에서 수면');
    if (DATA.status[id].unit === 'turn') parts.push('전투 종료 시 자동 해제');
    return parts.join(' / ');
  },

  // 전투 중 자기 턴 시작 처리 → { msgs, skip }
  tickTurn(unit) {
    const msgs = [];
    const s = G.stats.get(unit);
    let skip = false;
    for (const st of unit.statuses) {
      const def = DATA.status[st.id];
      if (def.regen && unit.hp > 0) {
        const h = Math.round(s.maxHp * def.regen);
        unit.hp = Math.min(s.maxHp, unit.hp + h);
        msgs.push(`${unit.name}: ${def.icon}${def.name} 체력 +${h}`);
      }
      if (def.dot && unit.hp > 0) {
        const d = Math.max(1, Math.round(s.maxHp * def.dot * (st.potency || 1)));
        unit.hp = Math.max(0, unit.hp - d);
        msgs.push(`${unit.name}: ${def.icon}${def.name} 피해 ${d}`);
      }
      if (def.skipTurn) skip = true;
    }
    // 턴 단위 지속시간 감소
    unit.statuses = unit.statuses.filter(st => {
      if (DATA.status[st.id].unit !== 'turn') return true;
      st.dur--;
      return st.dur > 0;
    });
    return { msgs, skip };
  },

  // 방 이동 시 처리 (파티원)
  tickRoom(m) {
    const msgs = [];
    if (m.downed) return msgs;
    const s = G.stats.member(m);
    for (const st of m.statuses) {
      const def = DATA.status[st.id];
      if (def.dotRoom) {
        const d = Math.max(1, Math.round(s.maxHp * def.dotRoom * (st.potency || 1)));
        const before = m.hp;
        m.hp = Math.max(1, m.hp - d);
        if (before !== m.hp) msgs.push(`${m.name}: ${def.icon}${def.name} 피해 ${before - m.hp}`);
      }
      if (def.regenRoom) {
        const h = G.party.heal(m, s.maxHp * def.regenRoom);
        if (h) msgs.push(`${m.name}: ${def.icon}${def.name} 체력 +${h}`);
      }
    }
    m.statuses = m.statuses.filter(st => {
      const def = DATA.status[st.id];
      if (def.unit !== 'room') return true;
      st.dur--;
      if (st.dur <= 0) { msgs.push(`${m.name}: [${def.name}] 효과가 끝났다`); return false; }
      return true;
    });
    G.party.clampVitals(m);
    return msgs;
  },

  // 전투 종료: 턴 단위 상태 제거
  endCombat(unit) {
    unit.statuses = unit.statuses.filter(st => DATA.status[st.id].unit !== 'turn');
  },
};
