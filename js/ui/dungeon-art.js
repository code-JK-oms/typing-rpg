// =============================================================
// 던전 배경 그리기 (SVG 문자열)
//   G.art.dungeon(id, { w, h, variant, room, seed })
//     id      : DATA.dungeons 의 id (d1 ~ d4, final)
//     variant : 'map'   = 지도 뒤 배경 (어둡게 깔림)
//               'stage' = 전투 무대 (아래 40% 어둡게 → 이모지가 잘 보이도록)
//               'room'  = 방 진입 장면 (stage + 방 종류 풍경)
//     room    : variant 'room' 일 때 방 종류 (battle, elite, treasure, event, safe, key, boss)
//   그림 좌표는 1280×720 기준이고, w/h 크기로 늘이거나 줄여서 보여줌 (가운데 기준으로 꽉 채움)
// 레이어 순서: 먼 배경 → 벽 → 소품 → 바닥 → 빛 → 안개·입자 → 방 풍경 → 어둡게 처리
// =============================================================
window.G = window.G || {};

G.art = (() => {
  const W = 1280, H = 720;

  // 같은 입력이면 항상 같은 그림이 나오도록 고정 시드 난수
  function seeded(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const n = v => Math.round(v * 10) / 10;

  // 울퉁불퉁한 선으로 위(또는 아래)를 막은 다각형
  function ridge(r, y, amp, step, closeY, x0 = 0, x1 = W) {
    let d = `M${x0} ${closeY}L${x0} ${n(y + (r() * 2 - 1) * amp)}`;
    for (let x = x0 + step; x < x1; x += step) d += `L${x} ${n(y + (r() * 2 - 1) * amp)}`;
    return d + `L${x1} ${n(y + (r() * 2 - 1) * amp)}L${x1} ${closeY}Z`;
  }
  // 세로로 울퉁불퉁한 옆벽 (side: 'L' | 'R')
  function sideWall(r, side, xEdge, amp, step) {
    const edge = side === 'L' ? 0 : W;
    let d = `M${edge} 0`;
    for (let y = 0; y <= H; y += step) d += `L${n(xEdge + (r() * 2 - 1) * amp)} ${y}`;
    return d + `L${edge} ${H}Z`;
  }
  const glow = (u, x, y, rad, id = 'glow') => `<circle cx="${x}" cy="${y}" r="${rad}" fill="url(#${u}-${id})"/>`;

  function torch(u, x, y, p) {
    return glow(u, x, y - 10, 170)
      + `<rect x="${x - 5}" y="${y}" width="10" height="60" rx="3" fill="#3a2a1a"/>`
      + `<path d="M${x - 14} ${y}h28l-4 10h-20z" fill="#5a4630"/>`
      + `<path d="M${x} ${y - 46}c10 14 16 22 12 34-3 9-9 12-12 12s-10-3-12-12c-3-12 4-20 12-34z" fill="${p.light}"/>`
      + `<path d="M${x} ${y - 26}c5 8 8 12 6 18-1 4-4 6-6 6s-5-2-6-6c-1-6 2-10 6-18z" fill="#ffe3a3"/>`;
  }
  function particles(r, count, color, area, size = [1, 3], opacity = [0.3, 0.9]) {
    let s = '';
    for (let i = 0; i < count; i++) {
      const x = area[0] + r() * (area[2] - area[0]), y = area[1] + r() * (area[3] - area[1]);
      s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(size[0] + r() * (size[1] - size[0]))}" fill="${color}" opacity="${n(opacity[0] + r() * (opacity[1] - opacity[0]))}"/>`;
    }
    return s;
  }

  // ---------------- 던전별 장면 ----------------
  const SCENES = {
    // 고블린 동굴: 바위벽 · 종유석 · 이끼 · 횃불 · 약탈품 · 거미줄
    cave(r, p, u) {
      let s = `<ellipse cx="640" cy="380" rx="360" ry="250" fill="${p.deep}"/>`;
      s += `<path d="${ridge(r, 330, 50, 80, H)}" fill="${p.wallFar}" opacity=".8"/>`;
      s += `<path d="${sideWall(r, 'L', 250, 45, 60)}" fill="${p.wall}"/><path d="${sideWall(r, 'R', 1030, 45, 60)}" fill="${p.wall}"/>`;
      s += `<path d="${ridge(r, 110, 40, 70, 0)}" fill="${p.wall}"/>`;
      for (let i = 0; i < 16; i++) {                                   // 종유석
        const x = n(40 + r() * 1200), len = n(40 + r() * 110), w = n(10 + r() * 22), top = n(90 + r() * 30);
        s += `<path d="M${x - w} ${top}L${x} ${n(top + len)}L${x + w} ${top}Z" fill="${i % 3 ? p.wall : p.wallHi}"/>`;
      }
      for (let i = 0; i < 10; i++) {                                   // 이끼
        const left = i % 2 === 0, x = left ? 120 + r() * 160 : 1000 + r() * 160;
        s += `<ellipse cx="${n(x)}" cy="${n(150 + r() * 420)}" rx="${n(20 + r() * 40)}" ry="${n(6 + r() * 10)}" fill="${p.accent}" opacity=".45"/>`;
      }
      s += '<g stroke="#d8dccb" stroke-width="1.2" fill="none" opacity=".22">'   // 거미줄 (왼쪽 위)
        + [0, 20, 40, 60, 80].map(a => { const rad = a * Math.PI / 180; return `<path d="M0 0L${n(Math.cos(rad) * 190)} ${n(Math.sin(rad) * 190)}"/>`; }).join('')
        + [50, 95, 140, 180].map(rr => `<path d="M${rr} 0Q${n(rr * 0.78)} ${n(rr * 0.5)} ${n(rr * 0.85)} ${n(rr * 0.85)}Q${n(rr * 0.5)} ${n(rr * 0.78)} 0 ${rr}"/>`).join('') + '</g>';
      s += `<path d="${ridge(r, 485, 14, 60, H)}" fill="${p.floor}"/>`;
      for (let i = 0; i < 12; i++) s += `<ellipse cx="${n(r() * 1280)}" cy="${n(510 + r() * 190)}" rx="${n(14 + r() * 34)}" ry="${n(6 + r() * 12)}" fill="${p.floorHi}"/>`;
      // 약탈품 더미 (오른쪽)
      s += `<path d="M1060 600q70-70 150 0z" fill="#5a4a2a"/>`;
      for (let i = 0; i < 14; i++) s += `<circle cx="${n(1080 + r() * 110)}" cy="${n(560 + r() * 36)}" r="7" fill="#e0b252" stroke="#8a6a24" stroke-width="2"/>`;
      s += torch(u, 250, 300, p) + torch(u, 1030, 300, p);
      s += particles(r, 18, p.light, [200, 160, 1080, 320], [1, 2.4]);
      return s;
    },

    // 버려진 광산: 버팀목 터널 · 광차 레일 · 등불 · 푸른 수정 · 무너진 갱도
    mine(r, p, u) {
      const vx = 640, vy = 400;
      let s = `<path d="M0 0H${W}L${vx + 130} ${vy - 90}H${vx - 130}Z" fill="${p.wallFar}"/>`
        + `<path d="M0 0L${vx - 130} ${vy - 90}V${vy + 40}L0 ${H}Z" fill="${p.wall}"/>`
        + `<path d="M${W} 0L${vx + 130} ${vy - 90}V${vy + 40}L${W} ${H}Z" fill="${p.wall}"/>`
        + `<path d="M0 ${H}L${vx - 130} ${vy + 40}H${vx + 130}L${W} ${H}Z" fill="${p.floor}"/>`
        + `<rect x="${vx - 130}" y="${vy - 90}" width="260" height="130" fill="${p.deep}"/>`;
      for (let i = 0; i < 30; i++) {                                    // 벽의 돌 결
        const left = r() < 0.5, t = r();
        const x = left ? n(t * (vx - 150)) : n(W - t * (vx - 150)), y = n(60 + r() * 520);
        s += `<path d="M${x} ${y}l${n(10 + r() * 20)} ${n(-4 + r() * 8)}" stroke="${p.wallHi}" stroke-width="2" opacity=".35"/>`;
      }
      // 레일
      s += `<path d="M${vx - 22} ${vy + 40}L380 ${H}M${vx + 22} ${vy + 40}L900 ${H}" stroke="#7a7064" stroke-width="5"/>`;
      for (let k = 0; k < 9; k++) {
        const t = Math.pow(k / 8, 1.8), y = n(vy + 40 + t * (H - vy - 40));
        const xl = n(vx - 22 - t * (vx - 22 - 380)) - 14, xr = n(vx + 22 + t * (900 - vx - 22)) + 14;
        s += `<path d="M${xl} ${y}H${xr}" stroke="#4a3a28" stroke-width="${n(3 + t * 9)}"/>`;
      }
      // 버팀목 (먼 것부터)
      [0.28, 0.42, 0.6, 0.8, 1.02].forEach(t => {
        const w = 1180 * t, h = 620 * t, x = vx - w / 2, y = vy + 40 - h * 0.9, th = 34 * t;
        const shade = t < 0.5 ? p.wall : p.wallHi;
        s += `<rect x="${n(x)}" y="${n(y)}" width="${n(th)}" height="${n(h * 0.9)}" fill="${shade}"/>`
          + `<rect x="${n(x + w - th)}" y="${n(y)}" width="${n(th)}" height="${n(h * 0.9)}" fill="${shade}"/>`
          + `<rect x="${n(x - th * 0.4)}" y="${n(y - th)}" width="${n(w + th * 0.8)}" height="${n(th)}" fill="${shade}"/>`
          + `<path d="M${n(x + th)} ${n(y)}l${n(th * 1.6)} ${n(th * 1.6)}M${n(x + w - th)} ${n(y)}l${n(-th * 1.6)} ${n(th * 1.6)}" stroke="${shade}" stroke-width="${n(th * 0.5)}"/>`;
      });
      // 푸른 수정
      [[150, 430, 1], [1120, 250, 0.8], [300, 180, 0.6]].forEach(([cx, cy, sc]) => {
        s += glow(u, cx, cy, 120 * sc, 'glow2');
        for (let i = -2; i <= 2; i++) {
          const h = (40 + r() * 50) * sc, w = 12 * sc, x = cx + i * 16 * sc, lean = i * 6 * sc;
          s += `<path d="M${n(x - w)} ${cy}L${n(x + lean)} ${n(cy - h)}L${n(x + w)} ${cy}Z" fill="${p.accent}" opacity="${n(0.6 + r() * 0.4)}"/>`;
        }
      });
      // 등불
      [[430, 190], [850, 190]].forEach(([x, y]) => {
        s += `<path d="M${x} ${y - 70}V${y}" stroke="#2a221a" stroke-width="3"/>` + glow(u, x, y + 20, 150)
          + `<rect x="${x - 14}" y="${y}" width="28" height="36" rx="5" fill="#3a2e20" stroke="#8a7050" stroke-width="2"/><rect x="${x - 8}" y="${y + 7}" width="16" height="22" rx="3" fill="${p.light}"/>`;
      });
      // 멀리 있는 광차 + 무너진 돌무더기
      s += `<path d="M${vx - 34} ${vy + 54}h68l-8 26h-52z" fill="#5a4a3a"/><circle cx="${vx - 18}" cy="${vy + 82}" r="6" fill="#2a2420"/><circle cx="${vx + 18}" cy="${vy + 82}" r="6" fill="#2a2420"/>`;
      s += `<path d="M960 720q40-120 120-150t200 40v110z" fill="${p.floorHi}"/>`;
      for (let i = 0; i < 9; i++) s += `<ellipse cx="${n(990 + r() * 260)}" cy="${n(600 + r() * 100)}" rx="${n(16 + r() * 24)}" ry="${n(10 + r() * 14)}" fill="${p.wallHi}" opacity=".7"/>`;
      s += particles(r, 22, p.fog, [100, 80, 1180, 560], [0.8, 1.8], [0.1, 0.35]);
      return s;
    },

    // 저주받은 늪: 고목 · 덩굴 · 수면 반사 · 연잎 · 안개 · 도깨비불
    swamp(r, p, u) {
      let s = glow(u, 980, 150, 180, 'glow2') + `<circle cx="980" cy="150" r="46" fill="#d6ebe0" opacity=".28"/>`;
      s += `<path d="${ridge(r, 380, 30, 50, H)}" fill="${p.wallFar}"/>`;
      const tree = (x, base, h, sc, flip) => {
        const f = flip ? -1 : 1;
        return `<path d="M${x - 22 * sc} ${base}C${x - 12 * sc} ${base - h * 0.4} ${x - 8 * sc} ${base - h * 0.7} ${x} ${base - h}C${x + 6 * sc} ${base - h * 0.7} ${x + 12 * sc} ${base - h * 0.4} ${x + 22 * sc} ${base}Z" fill="${p.wall}"/>`
          + `<path d="M${x} ${n(base - h * 0.55)}q${n(f * 60 * sc)} -30 ${n(f * 110 * sc)} -90M${x} ${n(base - h * 0.75)}q${n(-f * 50 * sc)} -20 ${n(-f * 80 * sc)} -70M${n(x + f * 70 * sc)} ${n(base - h * 0.55 - 40 * sc)}l${n(f * 30 * sc)} 10" stroke="${p.wall}" stroke-width="${n(9 * sc)}" stroke-linecap="round" fill="none"/>`;
      };
      s += tree(120, 520, 430, 1.2, false) + tree(330, 500, 300, 0.8, true) + tree(1000, 500, 320, 0.85, false) + tree(1190, 530, 470, 1.25, true);
      s += `<path d="${ridge(r, 50, 25, 60, 0)}" fill="${p.wall}"/>`;
      for (let i = 0; i < 16; i++) {                                    // 늘어진 덩굴
        const x = n(r() * 1280), len = n(80 + r() * 180), sw = n(-20 + r() * 40);
        s += `<path d="M${x} 40q${sw} ${n(len / 2)} ${n(sw / 3)} ${len}" stroke="${p.accent}" stroke-width="3" fill="none" opacity=".55"/>`;
      }
      s += `<rect x="0" y="470" width="${W}" height="250" fill="${p.floor}"/>`;
      s += `<ellipse cx="980" cy="560" rx="40" ry="8" fill="#d6ebe0" opacity=".12"/>`;
      for (let i = 0; i < 18; i++) s += `<path d="M${n(r() * 1200)} ${n(490 + r() * 220)}h${n(40 + r() * 120)}" stroke="${p.floorHi}" stroke-width="2" opacity=".28"/>`;
      for (let i = 0; i < 9; i++) {                                     // 연잎
        const x = n(r() * 1280), y = n(520 + r() * 180), rx = n(18 + r() * 22);
        s += `<path d="M${x} ${y}m-${rx} 0a${rx} ${n(rx * 0.35)} 0 1 0 ${n(rx * 2)} 0l-${rx} 0z" fill="${p.accent}" opacity=".75"/>`;
      }
      for (let i = 0; i < 6; i++) s += `<ellipse cx="${n(r() * 1280)}" cy="${n(380 + r() * 260)}" rx="${n(200 + r() * 200)}" ry="${n(30 + r() * 40)}" fill="${p.fog}" opacity=".16" filter="url(#${u}-blur)"/>`;
      [[420, 360], [760, 300], [890, 420], [230, 300]].forEach(([x, y]) => {
        s += glow(u, x, y, 60) + `<circle cx="${x}" cy="${y}" r="6" fill="${p.light}"/><circle cx="${x}" cy="${y}" r="2.5" fill="#f2fff2"/>`;
      });
      return s;
    },

    // 화염 요새: 돌 성벽 · 깃발 · 쇠사슬 · 용암 수로 · 불티
    fortress(r, p, u) {
      let s = `<rect x="0" y="40" width="${W}" height="440" fill="${p.wall}"/><rect x="0" y="40" width="${W}" height="440" fill="url(#${u}-brick)"/>`;
      s += `<path d="M500 480V250a140 140 0 0 1 280 0v230z" fill="${p.deep}"/>` + glow(u, 640, 420, 200)
        + `<path d="M500 480V250a140 140 0 0 1 280 0v230" stroke="${p.wallHi}" stroke-width="18" fill="none"/>`;
      for (let x = 0; x < W; x += 80) s += `<rect x="${x}" y="0" width="50" height="48" fill="${p.wallHi}"/>`;   // 성가퀴
      [150, 1070].forEach(x => {                                         // 기둥
        s += `<rect x="${x}" y="40" width="60" height="440" fill="${p.wallHi}"/><rect x="${x - 12}" y="60" width="84" height="22" fill="${p.wallFar}"/><rect x="${x - 12}" y="452" width="84" height="28" fill="${p.wallFar}"/>`;
      });
      [330, 900].forEach(x => {                                          // 찢어진 깃발
        let d = `M${x} 90h100v180`;
        for (let k = 0; k < 5; k++) d += `l-10 ${n(-12 - r() * 30)}l-10 ${n(12 + r() * 30)}`;
        s += `<path d="M${x - 8} 86h116" stroke="#3a2a20" stroke-width="8"/><path d="${d}z" fill="${p.accent}"/>`
          + `<circle cx="${x + 50}" cy="160" r="22" fill="none" stroke="#e0b252" stroke-width="3"/><path d="M${x + 50} 145l7 15-7 15-7-15z" fill="#e0b252"/>`;
      });
      [560, 720].forEach((x, i) => {                                     // 쇠사슬
        for (let y = 50; y < 230 + i * 50; y += 22) s += `<ellipse cx="${x}" cy="${y}" rx="${(y / 22) % 2 ? 4 : 8}" ry="11" fill="none" stroke="#6a5a56" stroke-width="4"/>`;
      });
      // 용암 수로
      let lava = `M0 482`;
      for (let x = 0; x <= W; x += 80) lava += `Q${x + 40} ${n(470 + r() * 10)} ${x + 80} 482`;
      s += glow(u, 320, 500, 260) + glow(u, 960, 500, 260)
        + `<path d="${lava}V540H0z" fill="url(#${u}-lava)"/>`
        + `<path d="M0 540H${W}" stroke="#ffd27a" stroke-width="2" opacity=".5"/>`;
      for (let i = 0; i < 14; i++) s += `<ellipse cx="${n(r() * 1280)}" cy="${n(495 + r() * 35)}" rx="${n(10 + r() * 30)}" ry="3" fill="#ffe08a" opacity=".55"/>`;
      s += `<rect x="0" y="540" width="${W}" height="180" fill="${p.floor}"/>`;
      for (let y = 560; y < H; y += 40) s += `<path d="M0 ${y}H${W}" stroke="${p.floorHi}" stroke-width="2" opacity=".5"/>`;
      s += particles(r, 40, p.fog, [0, 100, 1280, 520], [1, 3], [0.3, 0.9]);
      return s;
    },

    // 공허의 성채: 별 · 소용돌이 · 균열 · 거꾸로 기둥 · 떠 있는 발판
    void(r, p, u) {
      let s = particles(r, 130, '#ffffff', [0, 0, 1280, 560], [0.5, 1.6], [0.2, 0.9]);
      for (let k = 1; k <= 6; k++) s += `<ellipse cx="640" cy="250" rx="${60 * k}" ry="${22 * k}" fill="none" stroke="${p.accent}" stroke-width="${7 - k}" opacity="${n(0.5 - k * 0.07)}" transform="rotate(-10 640 250)"/>`;
      s += glow(u, 640, 250, 260, 'glow2');
      let crack = 'M640 40', crack2 = '';
      const pts = [];
      for (let y = 40; y <= 440; y += 40) pts.push([n(640 + (r() * 2 - 1) * 26), y]);
      pts.forEach(([x, y], i) => { crack += `L${n(x - 6 - (i % 3) * 4)} ${y}`; });
      pts.slice().reverse().forEach(([x, y], i) => { crack2 += `L${n(x + 6 + (i % 3) * 4)} ${y}`; });
      s += `<path d="${crack}${crack2}Z" fill="${p.light}"/><path d="M640 40${pts.map(([x, y]) => `L${x} ${y}`).join('')}" stroke="#ffffff" stroke-width="3" fill="none" opacity=".75"/>`;
      [[170, 260], [1050, 220]].forEach(([x, len]) => {                  // 거꾸로 매달린 기둥
        let d = `M${x} 0h80v${len}`;
        for (let k = 0; k < 4; k++) d += `l-10 ${n(-10 + r() * 24)}l-10 ${n(-10 + r() * 24)}`;
        s += `<path d="${d}z" fill="${p.wall}"/><rect x="${x - 10}" y="0" width="100" height="26" fill="${p.wallHi}"/>`;
      });
      const plat = (cx, cy, w, depth) => {
        let under = '';
        for (let x = cx + w / 2; x >= cx - w / 2; x -= w / 8) under += `L${n(x)} ${n(cy + depth * (0.3 + r() * 0.7))}`;
        return `<path d="M${cx - w / 2} ${cy}H${cx + w / 2}${under}Z" fill="${p.wall}"/><path d="M${cx - w / 2} ${cy}H${cx + w / 2}l-12 10H${cx - w / 2 + 12}z" fill="${p.floorHi}"/>`;
      };
      s += plat(260, 380, 180, 70) + plat(1030, 340, 150, 60) + plat(420, 250, 70, 30);
      s += `<path d="M40 500H1240L1210 512H70Z" fill="${p.floorHi}"/>`;
      let under = '';
      for (let x = 1240; x >= 40; x -= 60) under += `L${x} ${n(560 + r() * 110)}`;
      s += `<path d="M40 500H1240${under}Z" fill="${p.floor}"/>`;
      for (let i = 0; i < 12; i++) {                                      // 떠다니는 돌조각
        const x = n(r() * 1280), y = n(560 + r() * 150), sz = n(6 + r() * 14);
        s += `<path d="M${x} ${y}l${sz} -${n(sz * 0.6)}l${n(sz * 0.6)} ${sz}l-${sz} ${n(sz * 0.4)}z" fill="${p.wall}"/>`;
      }
      s += particles(r, 30, p.fog, [0, 300, 1280, 700], [1, 2.4], [0.2, 0.7]);
      return s;
    },
  };

  // ---------------- 방 종류별 풍경 (방 진입 장면) ----------------
  const PROPS = {
    battle(p) {
      const bone = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-34" y="-5" width="68" height="10" rx="5" fill="#d8d2c0"/><circle cx="-34" cy="-6" r="7" fill="#d8d2c0"/><circle cx="-34" cy="6" r="7" fill="#d8d2c0"/><circle cx="34" cy="-6" r="7" fill="#d8d2c0"/><circle cx="34" cy="6" r="7" fill="#d8d2c0"/></g>`;
      let s = bone(470, 650, 18) + bone(500, 655, -24) + bone(820, 640, 70);
      s += `<g fill="#d8d2c0"><circle cx="760" cy="664" r="18"/><rect x="749" y="672" width="22" height="12" rx="3"/></g><circle cx="753" cy="662" r="4" fill="#1a1414"/><circle cx="767" cy="662" r="4" fill="#1a1414"/>`;
      for (let i = 0; i < 6; i++) s += `<ellipse cx="${560 + i * 34}" cy="${600 + (i % 2) * 14}" rx="8" ry="13" fill="#000" opacity=".35"/>`;
      return s;
    },
    elite(p) {
      let s = `<rect x="456" y="400" width="10" height="250" fill="#3a2a20"/><path d="M466 410h130l-24 40 24 40h-130z" fill="#7a1f1a"/><path d="M500 430l14 20-14 20-14-20z" fill="#e0b252"/>`;
      for (let i = 0; i < 9; i++) {
        const row = i < 4 ? 0 : i < 7 ? 1 : 2, col = i < 4 ? i : i < 7 ? i - 4 : 0;
        const x = 760 + col * 36 + row * 18, y = 650 - row * 28;
        s += `<circle cx="${x}" cy="${y}" r="16" fill="#d8d2c0"/><circle cx="${x - 5}" cy="${y - 2}" r="3.5" fill="#1a1414"/><circle cx="${x + 5}" cy="${y - 2}" r="3.5" fill="#1a1414"/>`;
      }
      return s;
    },
    treasure(p) {
      return `<path d="M590 0h100l70 620H520z" fill="#fff6d0" opacity=".1"/>`
        + `<ellipse cx="640" cy="650" rx="130" ry="18" fill="#000" opacity=".4"/>`
        + `<rect x="560" y="560" width="160" height="86" rx="6" fill="#7a4a22"/><path d="M560 566c0-50 160-50 160 0z" fill="#8f5a2a"/>`
        + `<path d="M560 566h160M600 530v116M680 530v116" stroke="#e0b252" stroke-width="8"/><rect x="626" y="574" width="28" height="30" rx="4" fill="#e0b252"/><circle cx="640" cy="587" r="4" fill="#3a2410"/>`
        + `<circle cx="600" cy="520" r="3" fill="#fff6d0"/><circle cx="700" cy="540" r="2.5" fill="#fff6d0"/><circle cx="660" cy="500" r="2" fill="#fff6d0"/>`;
    },
    event(p) {
      return `<rect x="534" y="430" width="12" height="220" fill="#4a3a2a"/><path d="M546 450h110l20 20-20 20H546z" fill="#6a5238"/><path d="M534 510H424l-20 20 20 20h110z" fill="#6a5238"/>`
        + `<path d="M560 470h80M420 530h100" stroke="#3a2a1a" stroke-width="3" opacity=".6"/>`
        + `<circle cx="790" cy="560" r="90" fill="${p.light}" opacity=".14"/><circle cx="790" cy="560" r="34" fill="${p.light}" opacity=".85"/><circle cx="780" cy="548" r="10" fill="#fff" opacity=".7"/>`
        + `<ellipse cx="790" cy="650" rx="60" ry="10" fill="#000" opacity=".35"/>`;
    },
    safe(p) {
      return `<circle cx="640" cy="600" r="200" fill="#ffb04a" opacity=".12"/><circle cx="640" cy="610" r="110" fill="#ffb04a" opacity=".14"/>`
        + `<g stroke="#5a3a20" stroke-width="16" stroke-linecap="round"><path d="M580 660l120-30M580 630l120 30"/></g>`
        + `<path d="M640 540c26 30 40 48 32 76-6 20-20 26-32 26s-26-6-32-26c-8-28 6-46 32-76z" fill="#ff8a2a"/><path d="M640 580c12 16 18 24 14 38-3 9-8 12-14 12s-11-3-14-12c-4-14 2-22 14-38z" fill="#ffe08a"/>`
        + `<rect x="800" y="620" width="190" height="44" rx="22" fill="#4a5a7a"/><rect x="800" y="620" width="56" height="44" rx="20" fill="#d8d2c0"/>`
        + `<path d="M330 660l50-90 50 90z" fill="#6a5a3a"/><path d="M380 570v90" stroke="#3a2a1a" stroke-width="3"/>`;
    },
    key(p) {
      return `<circle cx="640" cy="500" r="130" fill="${p.light}" opacity=".12"/>`
        + `<path d="M540 660l20-110h160l20 110z" fill="${p.wallHi}"/><rect x="530" y="535" width="220" height="22" rx="4" fill="${p.floorHi}"/>`
        + `<path d="M560 600h160" stroke="${p.deep}" stroke-width="3" opacity=".6"/>`
        + `<g transform="translate(640 512) rotate(-20)"><circle cx="-34" cy="0" r="16" fill="none" stroke="#e0b252" stroke-width="8"/><path d="M-18 0h58M28 0v14M40 0v10" stroke="#e0b252" stroke-width="8" stroke-linecap="round"/></g>`
        + `<circle cx="610" cy="470" r="3" fill="#fff6d0"/><circle cx="680" cy="480" r="2.5" fill="#fff6d0"/>`;
    },
    boss(p) {
      return `<path d="M420 650V300a220 220 0 0 1 440 0v350z" fill="#140f12"/>`
        + `<path d="M420 650V300a220 220 0 0 1 440 0v350" fill="none" stroke="${p.wallHi}" stroke-width="26"/>`
        + `<path d="M640 82V650" stroke="#000" stroke-width="6" opacity=".7"/>`
        + `<circle cx="640" cy="380" r="150" fill="${p.light}" opacity=".08"/>`
        + `<circle cx="640" cy="380" r="86" fill="none" stroke="${p.light}" stroke-width="5" opacity=".8"/><circle cx="640" cy="380" r="62" fill="none" stroke="${p.light}" stroke-width="2" opacity=".6"/>`
        + `<path d="M640 300l22 60 62 20-62 20-22 60-22-60-62-20 62-20z" fill="none" stroke="${p.light}" stroke-width="4"/>`
        + `<path d="M470 520h40M770 520h40M470 560h40M770 560h40" stroke="#e0b252" stroke-width="8" stroke-linecap="round" opacity=".7"/>`;
    },
  };

  function dungeon(id, opts = {}) {
    const art = DATA.dungeonArt[id];
    if (!art) return '';
    const { w = W, h = H, variant = 'stage', room = null, seed = 7 } = opts;
    const p = art.palette;
    const u = `da-${id}-${variant}-${room || 'x'}-${seed}`;           // 한 화면에 여러 장 있어도 id가 겹치지 않게
    const r = seeded(seed * 9973 + id.length * 131 + id.charCodeAt(id.length - 1));
    const defs = `<defs>`
      + `<linearGradient id="${u}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.skyTop}"/><stop offset="1" stop-color="${p.skyBottom}"/></linearGradient>`
      + `<radialGradient id="${u}-glow"><stop offset="0" stop-color="${p.light}" stop-opacity=".55"/><stop offset="1" stop-color="${p.light}" stop-opacity="0"/></radialGradient>`
      + `<radialGradient id="${u}-glow2"><stop offset="0" stop-color="${p.accent}" stop-opacity=".5"/><stop offset="1" stop-color="${p.accent}" stop-opacity="0"/></radialGradient>`
      + `<linearGradient id="${u}-lava" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset=".5" stop-color="${p.light}"/><stop offset="1" stop-color="#9a2a10"/></linearGradient>`
      + `<pattern id="${u}-brick" width="120" height="48" patternUnits="userSpaceOnUse"><path d="M0 0H120M0 24H120M60 0V24M0 24V48M120 24V48" stroke="${p.wallFar}" stroke-width="3" fill="none"/></pattern>`
      + `<filter id="${u}-blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>`
      + `<linearGradient id="${u}-shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></linearGradient>`
      + `<radialGradient id="${u}-vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>`
      + `</defs>`;
    let body = `<rect width="${W}" height="${H}" fill="url(#${u}-bg)"/>` + SCENES[art.scene](r, p, u);
    if (variant !== 'map') body += `<rect width="${W}" height="${H}" fill="url(#${u}-shade)"/>`;
    if (variant === 'room' && room && PROPS[room]) body += PROPS[room](p);   // 방 풍경은 어둡게 처리한 위에 그려서 또렷하게
    body += `<rect width="${W}" height="${H}" fill="url(#${u}-vig)"/>`;
    if (variant === 'map') body += `<rect width="${W}" height="${H}" fill="#0b0d12" opacity=".55"/>`;
    const label = G.util ? G.util.esc(DATA.dungeons[id] ? DATA.dungeons[id].name : id) : id;
    return `<svg class="dungeon-art" width="${w}" height="${h}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label} 배경">${defs}${body}</svg>`;
  }

  return { dungeon, SCENES, PROPS, ROOM_TYPES: Object.keys(PROPS) };
})();
