// 난수 & 공용 도우미
window.G = window.G || {};

G.rng = {
  float(a = 0, b = 1) { return a + Math.random() * (b - a); },
  int(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); },
  chance(p) { return Math.random() < p; },
  pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  },
  // list 중 weightFn(항목) 가중치로 하나 뽑기
  weighted(list, weightFn) {
    const total = list.reduce((s, x) => s + Math.max(0, weightFn(x)), 0);
    if (total <= 0) return list[0];
    let roll = Math.random() * total;
    for (const x of list) { roll -= Math.max(0, weightFn(x)); if (roll < 0) return x; }
    return list[list.length - 1];
  },
};

G.util = {
  clamp(v, a, b) { return Math.max(a, Math.min(b, v)); },
  uid(prefix = 'u') { return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); },
  pct(x, digits = 0) { return (x * 100).toFixed(digits) + '%'; },
  esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  clone(o) { return JSON.parse(JSON.stringify(o)); },
};
