// 저장 / 불러오기 (localStorage 슬롯 3개 + 파일 내보내기)
window.G = window.G || {};

G.save = {
  PREFIX: 'dungeon_expedition_slot_',
  SLOTS: 3,
  current: 0,

  meta() {
    const s = G.state;
    const hero = Object.values(s.roster).find(m => m.hero) || Object.values(s.roster)[0];
    return {
      time: Date.now(),
      hero: hero ? hero.name : '?',
      job: hero ? hero.job : '',
      level: hero ? hero.level : 1,
      keys: Object.keys(s.keys).length,
      location: s.location === 'dungeon' && s.run ? DATA.dungeons[s.run.dungeonId].name : '마을',
    };
  },

  write(slot = this.current) {
    if (!G.state) return false;
    try {
      localStorage.setItem(this.PREFIX + slot, JSON.stringify({ meta: this.meta(), state: G.state }));
      this.current = slot;
      return true;
    } catch (e) { console.error(e); return false; }
  },

  autosave() {
    if (!G.state || (G.combat && G.combat.active)) return;
    if (this.write(this.current)) G.ui && G.ui.toast && G.ui.toast('💾 자동 저장됨', 'dim');
  },

  read(slot) {
    try {
      const raw = localStorage.getItem(this.PREFIX + slot);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  },

  load(slot) {
    const data = this.read(slot);
    if (!data || !data.state) return false;
    G.state = data.state;
    this.current = slot;
    this.migrate();
    return true;
  },

  list() {
    const out = [];
    for (let i = 0; i < this.SLOTS; i++) { const d = this.read(i); out.push(d ? d.meta : null); }
    return out;
  },

  remove(slot) { localStorage.removeItem(this.PREFIX + slot); },

  // 데이터에서 삭제된 직업/아이템이 세이브에 남아 있으면 정리
  migrate() {
    const s = G.state;
    for (const id of Object.keys(s.roster)) {
      if (!DATA.jobs[s.roster[id].job]) { delete s.roster[id]; }
    }
    s.party = s.party.filter(id => s.roster[id]);
    s.inventory = s.inventory.filter(e => e.kind === 'equip' ? DATA.equipment[e.baseId] : DATA.items[e.id]);
    s.tavern = (s.tavern || []).filter(c => DATA.jobs[c.job]);
    s.shopEquip = s.shopEquip || [];
    for (const m of Object.values(s.roster)) {
      for (const slot in m.equip) if (m.equip[slot] && !DATA.equipment[m.equip[slot].baseId]) m.equip[slot] = null;
      m.statuses = (m.statuses || []).filter(st => DATA.status[st.id]);
    }
  },

  exportFile() {
    if (!G.state) return;
    const blob = new Blob([JSON.stringify({ meta: this.meta(), state: G.state }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `dungeon-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },

  importFile(file, slot, done) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data.state || !data.state.roster) throw new Error('형식 오류');
        G.state = data.state;
        this.current = slot;
        this.migrate();
        this.write(slot);
        done(true);
      } catch (e) { done(false); }
    };
    reader.readAsText(file);
  },
};
