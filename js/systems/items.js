// 아이템: 생성 / 인벤토리 / 장착 / 내구도 / 수리 / 사용
window.G = window.G || {};

G.items = {
  rarityIndex(id) { return DATA.rarities.findIndex(r => r.id === id); },
  rarity(id) { return DATA.rarities.find(r => r.id === id) || DATA.rarities[0]; },

  // 등급 추첨: 레벨이 높을수록 높은 등급이 해금, bonusTier 가 높을수록 높은 등급 확률 상승
  rollRarity(level, bonusTier = 0, minIdx = 0) {
    let cands = DATA.rarities.map((r, i) => ({ r, i })).filter(x => level >= x.r.minLevel && x.i >= minIdx);
    if (!cands.length) cands = [{ r: DATA.rarities[minIdx], i: minIdx }];
    return G.rng.weighted(cands, x => x.r.weight * Math.pow(1 + bonusTier, x.i)).r.id;
  },

  pickBase(level, slot) {
    const cands = Object.entries(DATA.equipment).filter(([, b]) => b.level <= level + 1 && (!slot || b.slot === slot));
    const pick = G.rng.weighted(cands, ([, b]) => 1 / (1 + Math.max(0, level - b.level) / 3));
    return pick[0];
  },

  // 장비 생성
  generate(level, opts = {}) {
    level = Math.max(1, Math.round(level));
    const baseId = opts.baseId || this.pickBase(level, opts.slot);
    const base = DATA.equipment[baseId];
    const rarityId = opts.rarity || this.rollRarity(level, opts.bonusTier || 0, opts.minRarity || 0);
    const r = this.rarity(rarityId), rIdx = this.rarityIndex(rarityId);
    const mult = r.statMult * (1 + 0.03 * Math.max(0, level - base.level));
    const stats = {};
    for (const k in base.stats) stats[k] = Math.round(base.stats[k] * mult) || base.stats[k];
    const maxDur = Math.round(base.dur * (1 + 0.1 * rIdx));
    const item = {
      kind: 'equip', uid: G.util.uid('i'), baseId, slot: base.slot, rarity: rarityId, ilvl: level,
      stats, enchants: [], dur: maxDur, maxDur, origMaxDur: maxDur, repairs: 0, broken: false,
    };
    const n = G.rng.int(r.enchants[0], r.enchants[1]);
    for (let i = 0; i < n; i++) { const e = this.rollEnchant(item); if (e) item.enchants.push(e); }
    return item;
  },

  rollEnchant(item, bonus = 0, exclude = []) {
    const used = item.enchants.map(e => e.id).concat(exclude);
    const cands = Object.keys(DATA.enchants).filter(id => DATA.enchants[id].slots.includes(item.slot) && !used.includes(id));
    if (!cands.length) return null;
    const id = G.rng.pick(cands);
    const def = DATA.enchants[id];
    const rIdx = this.rarityIndex(item.rarity);
    const value = Math.max(1, Math.round((def.base + def.perRarity * rIdx + def.perLevel * item.ilvl) * G.rng.float(0.85, 1.15) * (1 + bonus)));
    return { id, value };
  },

  name(item) { return DATA.equipment[item.baseId].name; },
  enchantText(e) { const d = DATA.enchants[e.id]; return d.desc.replace('{v}', e.value); },

  // ---------------- 인벤토리 ----------------
  add(id, qty = 1) {
    if (!DATA.items[id] || qty <= 0) return;
    const st = G.state.inventory.find(e => e.kind === 'stack' && e.id === id);
    if (st) st.qty += qty; else G.state.inventory.push({ kind: 'stack', id, qty });
    if (G.state.run && G.state.location === 'dungeon') G.state.run.gainedStacks[id] = (G.state.run.gainedStacks[id] || 0) + qty;
  },
  count(id) { const st = G.state.inventory.find(e => e.kind === 'stack' && e.id === id); return st ? st.qty : 0; },
  remove(id, qty = 1) {
    const st = G.state.inventory.find(e => e.kind === 'stack' && e.id === id);
    if (!st || st.qty < qty) return false;
    st.qty -= qty;
    if (st.qty <= 0) G.state.inventory.splice(G.state.inventory.indexOf(st), 1);
    return true;
  },
  hasAll(ingredients, times = 1) { return Object.entries(ingredients).every(([id, n]) => this.count(id) >= n * times); },
  consumeAll(ingredients) { for (const [id, n] of Object.entries(ingredients)) this.remove(id, n); },

  addEquip(item) {
    G.state.inventory.push(item);
    if (G.state.run && G.state.location === 'dungeon') G.state.run.gainedItems.push(item.uid);
  },
  equipList() { return G.state.inventory.filter(e => e.kind === 'equip'); },
  stackList() { return G.state.inventory.filter(e => e.kind === 'stack'); },

  // uid로 장비 찾기 (인벤토리 또는 착용 중)
  find(uid) {
    const inv = G.state.inventory.find(e => e.kind === 'equip' && e.uid === uid);
    if (inv) return { item: inv, owner: null };
    for (const m of Object.values(G.state.roster)) for (const slot in m.equip) {
      if (m.equip[slot] && m.equip[slot].uid === uid) return { item: m.equip[slot], owner: m, slot };
    }
    return null;
  },
  allEquipment() {
    const out = [];
    for (const m of G.party.active()) for (const slot in m.equip) if (m.equip[slot]) out.push({ item: m.equip[slot], owner: m });
    for (const e of this.equipList()) out.push({ item: e, owner: null });
    return out;
  },
  destroy(uid) {
    const f = this.find(uid);
    if (!f) return;
    if (f.owner) { f.owner.equip[f.slot] = null; G.party.clampVitals(f.owner); }
    else G.state.inventory.splice(G.state.inventory.indexOf(f.item), 1);
  },

  equip(m, uid) {
    const idx = G.state.inventory.findIndex(e => e.kind === 'equip' && e.uid === uid);
    if (idx < 0) return false;
    const item = G.state.inventory[idx];
    G.state.inventory.splice(idx, 1);
    if (m.equip[item.slot]) G.state.inventory.push(m.equip[item.slot]);
    m.equip[item.slot] = item;
    G.party.clampVitals(m);
    return true;
  },
  unequip(m, slot) {
    if (!m.equip[slot]) return false;
    G.state.inventory.push(m.equip[slot]);
    m.equip[slot] = null;
    G.party.clampVitals(m);
    return true;
  },

  // ---------------- 내구도 ----------------
  wearMult(item, owner) {
    let mult = 1;
    for (const t of DATA.equipment[item.baseId].traits || []) if (DATA.traits[t] && DATA.traits[t].wearMult) mult *= DATA.traits[t].wearMult;
    for (const e of item.enchants) if (DATA.enchants[e.id] && DATA.enchants[e.id].wearReduce) mult *= Math.max(0.1, 1 - e.value / 100);
    if (owner) mult *= Math.max(0.1, 1 - G.perks.bonus(owner, 'durabilitySave'));
    return mult;
  },
  // 내구도 감소 → 메시지 반환
  //  · 내구도가 0이 되면 '파손 직전'(broken). 능력치는 그대로지만 경고
  //  · 이미 파손 직전인 장비를 한 번 더 쓰면 완전히 부서져 사라짐
  wear(m, slot, amount = 1) {
    const item = m.equip[slot];
    if (!item) return null;
    if (item.broken) {
      m.equip[slot] = null;
      G.party.clampVitals(m);
      return `💥 ${m.name}의 [${this.name(item)}]이(가) 완전히 부서져 사라졌다!`;
    }
    item.dur = Math.max(0, item.dur - amount * this.wearMult(item, m));
    if (item.dur <= 0) {
      item.broken = true;
      return `⚠️ ${m.name}의 [${this.name(item)}] 파손 직전! 수리하지 않고 한 번 더 쓰면 부서져 사라진다.`;
    }
    return null;
  },

  // 파밍·상점에서 '보유 중' 표시용: 같은 기본형 장비(인벤토리 + 모든 동료 착용) 또는 같은 소모품 개수
  ownedInfo(entry) {
    if (entry.kind !== 'equip') {
      const count = this.count(entry.id);
      return { owned: count > 0, count };
    }
    const same = [];
    for (const e of this.equipList()) if (e.baseId === entry.baseId && e.uid !== entry.uid) same.push({ item: e, owner: null });
    for (const m of Object.values(G.state.roster)) for (const slot in m.equip) {
      const it = m.equip[slot];
      if (it && it.baseId === entry.baseId && it.uid !== entry.uid) same.push({ item: it, owner: m });
    }
    if (!same.length) return { owned: false, count: 0 };
    const score = (it) => Object.values(G.stats.itemStats(it)).reduce((s, v) => s + v, 0);
    const best = same.reduce((a, b) => (score(b.item) > score(a.item) ? b : a));
    const mine = G.stats.itemStats(entry), theirs = G.stats.itemStats(best.item);
    const compare = {};
    for (const k of new Set([...Object.keys(mine), ...Object.keys(theirs)])) {
      const d = Math.round((mine[k] || 0) - (theirs[k] || 0));
      if (d) compare[k] = d;
    }
    return {
      owned: true, count: same.length, best: best.item, bestOwner: best.owner, compare,
      rarityDiff: this.rarityIndex(entry.rarity) - this.rarityIndex(best.item.rarity),
    };
  },

  // 수리 시 완전 파괴 확률: 첫 수리 0%, 수리할수록 증가
  repairBreakChance(item, owner, atSmith = false) {
    const n = item.repairs;
    if (n === 0) return 0;
    let c = Math.min(0.8, 0.06 * n + 0.015 * n * n);
    const safe = Math.max(G.party.bonusMax('repairSafe'), owner ? G.perks.bonus(owner, 'repairSafe') : 0);
    c *= (1 - safe);
    if (atSmith) c *= 0.5;
    return c;
  },
  repairLoss(item) { return Math.max(1, Math.round(item.origMaxDur * 0.08)); },
  needsRepair(item) { return item.broken || item.dur < item.maxDur; },
  repair(uid, atSmith = false) {
    const f = this.find(uid);
    if (!f) return { ok: false, msg: '아이템이 없습니다' };
    const item = f.item;
    if (!this.needsRepair(item)) return { ok: false, msg: '수리할 필요가 없습니다' };
    const chance = this.repairBreakChance(item, f.owner, atSmith);
    G.state.stats.repaired++;
    if (G.rng.chance(chance)) {
      this.destroy(uid);
      return { ok: false, destroyed: true, msg: `💥 수리 도중 [${this.name(item)}]이(가) 완전히 부서져 사라졌다!` };
    }
    item.maxDur = Math.max(1, item.maxDur - this.repairLoss(item));
    item.dur = item.maxDur;
    item.repairs++;
    item.broken = false;
    if (f.owner) G.party.clampVitals(f.owner);
    return { ok: true, msg: `🔧 [${this.name(item)}] 수리 완료 (최대 내구도 ${item.maxDur})` };
  },
  smithCost(item) {
    const r = this.rarityIndex(item.rarity);
    return Math.round((10 + item.ilvl * 4) * (1 + r * 0.5) * (item.broken ? 1.5 : 1));
  },

  // ---------------- 가격 ----------------
  equipValue(item) { return Math.round(12 * (item.ilvl + 3) * this.rarity(item.rarity).priceMult); },
  sellPrice(entry) {
    if (entry.kind === 'equip') return Math.max(1, Math.round(this.equipValue(entry) * 0.4 * (entry.broken ? 0.3 : entry.dur / entry.maxDur * 0.5 + 0.5)));
    return Math.max(1, Math.round((DATA.items[entry.id].price || 1) * 0.4));
  },
  sell(entry) {
    const idx = G.state.inventory.indexOf(entry);
    if (idx < 0) return 0;
    const price = this.sellPrice(entry);
    if (entry.kind === 'stack') { this.remove(entry.id, 1); }
    else G.state.inventory.splice(idx, 1);
    G.state.gold += price;
    return price;
  },

  // ---------------- 소모품 사용 ----------------
  // 사용 가능 여부/대상 종류
  targetMode(id) {
    const def = DATA.items[id];
    if (!def || !def.use) return null;
    if (def.use.party) return 'party';
    if (def.use.revive) return 'downed';
    return 'member';
  },
  use(id, target) {
    const def = DATA.items[id];
    if (!def || !def.use || this.count(id) < 1) return { ok: false, msg: '사용할 수 없습니다' };
    const u = def.use;
    const msgs = [];
    const targets = u.party ? G.party.alive() : [target];
    if (!u.party) {
      if (!target) return { ok: false, msg: '대상이 없습니다' };
      if (u.revive && !target.downed) return { ok: false, msg: '쓰러진 동료에게만 사용할 수 있습니다' };
      if (!u.revive && target.downed) return { ok: false, msg: '쓰러진 동료에게는 사용할 수 없습니다' };
    }
    this.remove(id, 1);
    for (const m of targets) {
      const s = G.stats.get(m);
      if (u.revive) { G.party.revive(m, u.revive); msgs.push(`${m.name} 부활!`); }
      if (u.heal) { const h = G.party.heal(m, s.maxHp * u.heal); if (h) msgs.push(`${m.name} 체력 +${h}`); }
      if (u.sp) { const r = G.party.restoreSp(m, s.maxSp * u.sp); if (r) msgs.push(`${m.name} 스태미너 +${r}`); }
      if (u.cleanse) { const rem = G.status.cleanse(m, u.cleanse); if (rem.length) msgs.push(`${m.name}: ${rem.map(x => DATA.status[x].name).join(', ')} 해제`); }
      if (u.buff) {
        const extra = def.type === 'food' ? G.party.bonusMax('foodBuffDur') : 0;
        G.status.apply(m, u.buff, { dur: DATA.status[u.buff].dur + extra, force: true });
        msgs.push(`${m.name}: [${DATA.status[u.buff].name}]`);
      }
      if (u.debuff) { if (G.status.apply(m, u.debuff)) msgs.push(`${m.name}: [${DATA.status[u.debuff].name}] 😖`); else msgs.push(`${m.name}: 디버프 저항!`); }
    }
    if (u.fatigue) { G.party.addFatigue(u.fatigue); msgs.push(`피로 ${u.fatigue > 0 ? '+' : ''}${u.fatigue}`); }
    return { ok: true, msg: `${def.icon} ${def.name} 사용 — ` + (msgs.join(' / ') || '효과 없음') };
  },

  // 요리 결과물을 소모품으로 등록
  registerDishes() {
    for (const [rid, r] of Object.entries(DATA.cooking)) {
      for (const q of ['great', 'normal', 'bad']) {
        const d = r[q];
        const parts = [];
        if (d.heal) parts.push(`체력 ${Math.round(d.heal * 100)}%`);
        if (d.sp) parts.push(`스태미너 ${Math.round(d.sp * 100)}%`);
        if (d.fatigue) parts.push(`피로 ${d.fatigue > 0 ? '+' : ''}${d.fatigue}`);
        if (d.buff) parts.push(`버프 [${DATA.status[d.buff].name}]`);
        if (d.debuff) parts.push(`디버프 [${DATA.status[d.debuff].name}]`);
        DATA.items[`dish_${rid}_${q}`] = {
          name: d.name || r.name, icon: d.icon || r.icon, type: 'food', quality: q, price: q === 'great' ? 40 : q === 'normal' ? 20 : 2,
          use: { party: true, heal: d.heal || 0, sp: d.sp || 0, fatigue: d.fatigue || 0, buff: d.buff, debuff: d.debuff },
          desc: `파티 전원: ${parts.join(', ')}`,
        };
      }
    }
  },
};
