// 상태 아이콘 그리기: 도형(data/status-icons.js) + 테두리(버프 방패꼴 / 디버프 마름모꼴 / 지속형 점선) + 남은 턴 숫자
window.G = window.G || {};

G.icons = {
  TONE: {
    job:     { stroke: '#e0b252', fill: '#2a2416', ink: '#f3d68f' },  // 직업 버프 (금색)
    food:    { stroke: '#5cc85c', fill: '#182a1b', ink: '#a8e6a8' },  // 요리 버프 (초록)
    monster: { stroke: '#e0743c', fill: '#2c1a12', ink: '#f2b48f' },  // 몬스터 버프
    debuff:  { stroke: '#e05a55', fill: '#2c1517', ink: '#f2a7a4' },  // 디버프 (빨강)
  },
  FRAME: {
    shield:  'M16 2l12 4v9c0 7-5 12-12 15C9 27 4 22 4 15V6z',
    diamond: 'M16 1.5L30.5 16 16 30.5 1.5 16z',
  },

  // id: 상태 id, size: px, turns: 남은 턴/방 (null 이면 숫자 없음)
  status(id, size = 28, turns = null) {
    const def = DATA.status[id];
    if (!def) return '';
    const sym = DATA.statusIcons && DATA.statusIcons[id];
    const tone = this.TONE[def.tone] || this.TONE.job;
    const label = G.util.esc(def.name);
    const inner = sym
      ? `<g transform="translate(8 8) scale(0.667)" fill="none" stroke="${tone.ink}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${sym}</g>`
      : `<text x="16" y="21" text-anchor="middle" font-size="13">${def.icon}</text>`;
    const badge = turns != null
      ? `<circle cx="26" cy="26" r="6" fill="#12141a" stroke="${tone.stroke}" stroke-width="1.5"/><text x="26" y="29" text-anchor="middle" font-size="8" font-weight="700" fill="#ece7da">${turns}</text>`
      : '';
    return `<svg class="status-icon" width="${size}" height="${size}" viewBox="0 0 32 32" role="img" aria-label="${label}">`
      + `<path d="${this.FRAME[def.shape]}" fill="${tone.fill}" stroke="${tone.stroke}" stroke-width="1.6"${def.dashed ? ' stroke-dasharray="3 2"' : ''}/>`
      + inner + badge + '</svg>';
  },

  // 메뉴용 잉크 아이콘 하나 (색은 글자색을 따라감)
  ui(name, size = 20) {
    const sym = DATA.uiIcons && DATA.uiIcons[name];
    if (!sym) return '';
    return `<svg class="ink-icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${sym}</svg>`;
  },

  // 화면에 한 번 넣어 두면 <svg><use href="#ink-이름"/></svg> 로 여러 번 쓸 수 있는 묶음
  sprite() {
    const syms = Object.entries(DATA.uiIcons || {}).map(([k, v]) =>
      `<symbol id="ink-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${v}</symbol>`).join('');
    return `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${syms}</svg>`;
  },
};
