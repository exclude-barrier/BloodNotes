// The title bleeds, blood runs down the red thread from knot to knot and gathers in a pool.
// Every shape is a plain path. Without motion the style sheet draws a still thread and pool.
const main = document.querySelector('main');
const hero = document.querySelector('#start');
const h1 = hero.querySelector('h1');
const knots = [...document.querySelectorAll('.knot')];
const RED = '#dc1f3a';
const LIGHT = '#ff8494';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand = (a, b) => a + Math.random() * (b - a);
const pointer = { x: -1e4, y: -1e4, speed: 0 };

let centers = [];

function goal() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const part = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  return centers[0] + part * (centers.at(-1) - centers[0]);
}

function mark(y) {
  const now = centers.findLastIndex((c) => c <= y + 1);
  knots.forEach((k, i) => k.classList.toggle('now', i === now));
  return now;
}

function measureKnots() {
  centers = knots.map((k) => k.offsetTop + parseFloat(getComputedStyle(k, '::before').top));
}

function layer(parent, name) {
  const canvas = document.createElement('canvas');
  canvas.className = name;
  canvas.setAttribute('aria-hidden', 'true');
  parent.append(canvas);
  const g = canvas.getContext('2d');
  const size = (w, h) => {
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    g.setTransform(scale, 0, 0, scale, 0, 0);
  };
  const view = { canvas, g, size, w: 0, h: 0, seen: false };
  new IntersectionObserver((e) => (view.seen = e.at(-1).isIntersecting)).observe(canvas);
  return view;
}

// Fills the outline given by its half width at each height, mirrored around x.
function column(g, x, top, bottom, gap, half) {
  const right = [];
  g.beginPath();
  for (let y = top; ; y = Math.min(bottom, y + gap)) {
    const w = half(y);
    g.lineTo(x - w, y);
    right.push(x + w, y);
    if (y >= bottom) break;
  }
  for (let i = right.length - 2; i >= 0; i -= 2) g.lineTo(right[i], right[i + 1]);
  g.fill();
}

function tear(g, x, y, r, tail) {
  g.beginPath();
  g.moveTo(x, y - tail);
  g.bezierCurveTo(x + r * 0.12, y - tail * 0.5, x + r, y - r * 0.8, x + r, y);
  g.arc(x, y, r, 0, Math.PI);
  g.bezierCurveTo(x - r, y - r * 0.8, x - r * 0.12, y - tail * 0.5, x, y - tail);
  g.fill();
}

function glint(g, x, y, r) {
  g.fillStyle = LIGHT;
  g.beginPath();
  g.ellipse(x - r * 0.36, y - r * 0.3, r * 0.13, r * 0.26, 0.5, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = RED;
}

function title() {
  const view = layer(hero, 'drips');
  const { g } = view;
  let sites = [];
  let unit = 1;
  let drips = [];
  let falling = [];
  let pause = 0.9;
  let limit = 0;

  // Finds the places along the lower edge of the letters where a drip can hang.
  async function measure() {
    const style = getComputedStyle(h1);
    const text = h1.lastChild.textContent.toUpperCase();
    const font = `${style.fontSize} ${style.fontFamily}`;
    await document.fonts.load(font, text);
    const range = document.createRange();
    range.selectNodeContents(h1.lastChild);
    const boxes = range.getClientRects();
    const at = hero.getBoundingClientRect();
    view.w = hero.offsetWidth;
    view.h = hero.offsetHeight + 70;
    view.size(view.w, view.h);
    drips = [];
    falling = [];
    sites = [];
    if (boxes.length !== 1) return;
    const box = boxes[0];
    const em = parseFloat(style.fontSize);
    unit = em / 104;
    limit = Math.max(2, Math.round(box.width / 90));
    const ink = document.createElement('canvas');
    ink.width = Math.ceil(box.width);
    ink.height = Math.ceil(em * 1.6);
    const c = ink.getContext('2d');
    c.font = font;
    const base = Math.round(em * 1.3);
    c.fillText(text, 0, base);
    const rise = c.measureText(text).fontBoundingBoxAscent;
    const { data } = c.getImageData(0, 0, ink.width, ink.height);
    const edge = (x) => {
      for (let y = ink.height - 1; y > base - em * 0.07; y--) if (data[(y * ink.width + x) * 4 + 3] > 128) return y + 1;
      return 0;
    };
    const room = Math.round(7 * unit);
    for (let x = room; x < ink.width - room; x += 2) {
      const y = edge(x);
      if (!y || !edge(x - room) || !edge(x + room)) continue;
      // How far the edge stays level, so a drip never sticks out beside a round letter.
      let span = 1;
      while (span < 13 * unit && y - Math.min(edge(x - span - 1), edge(x + span + 1)) <= 1.5 * unit) span++;
      if (span > 6 * unit) sites.push({ x: box.left - at.left + x, y: box.top - at.top + rise + y - base, span });
    }
  }

  function start() {
    const at = h1.getBoundingClientRect();
    const near = pointer.y > at.top - 30 && pointer.y < at.bottom + 60;
    const px = pointer.x - at.left;
    const free = sites.filter((s) => drips.every((d) => Math.abs(d.x - s.x) > 24 * unit));
    const close = near ? free.filter((s) => Math.abs(s.x - px) < 50 * unit) : [];
    const pool = close.length ? close : free;
    if (!pool.length) return;
    const s = pool[Math.floor(Math.random() * pool.length)];
    drips.push({ ...s, l: 0, max: rand(26, 66) * unit, w: rand(3.4, 5.6) * unit, q: 0, torn: 0 });
  }

  function drawDrip(d) {
    const neck = d.w * (0.62 - 0.5 * d.q * d.q);
    const tip = Math.min(d.l / 2, d.torn ? neck * 1.3 : d.w * (0.6 + 0.5 * d.q));
    const from = Math.max(0.01, d.l - tip);
    const flare = Math.min(d.l, 13 * unit);
    const shoulder = Math.min(d.w * 1.5, d.span - neck) * Math.min(1, d.l / (8 * unit));
    column(g, d.x, d.y - 2 * unit, d.y + d.l, 0.5, (at) => {
      const y = Math.max(0, at - d.y);
      const close = y > from ? Math.sqrt(Math.max(0, 1 - ((y - from) / tip) ** 2)) : 1;
      const up = y < flare ? shoulder * (1 - y / flare) ** 2 : 0;
      const t = Math.min(1, Math.max(0, (from - y) / (tip * 3.4)));
      const bulb = neck + (tip - neck) * (1 - t * t * (3 - 2 * t));
      return Math.max(Math.min(neck, d.l) + up, bulb) * close;
    });
  }

  return {
    measure,
    step(dt) {
      if (!view.seen || !sites.length) return;
      const at = h1.getBoundingClientRect();
      const over = pointer.y > at.top - 30 && pointer.y < at.bottom + 60;
      pause -= dt * (over ? 3 : 1);
      if (pause < 0) {
        pause = rand(0.35, 0.95);
        if (drips.length < limit + (over ? 2 : 0)) start();
      }
      g.clearRect(0, 0, view.w, view.h);
      g.fillStyle = RED;
      for (const d of drips) {
        const rush = over && Math.abs(pointer.x - at.left - d.x) < 60 * unit ? 2.6 : 1;
        if (d.torn) {
          d.torn += dt;
          d.q *= Math.exp(-6 * dt);
          d.l += ((d.torn > 0.5 ? -2 : 7 * unit) - d.l) * (d.torn > 0.5 ? 3 : 11) * dt;
        } else {
          d.l += (5 + 42 * (d.l / d.max) ** 1.5) * unit * rush * dt;
          d.q = d.l / d.max;
          if (d.q >= 1) {
            const r = d.w * 1.1;
            falling.push({ x: d.x, y: d.y + d.l - r, from: d.y + d.l, v: 30, r, age: 0 });
            d.l -= r * 4;
            d.torn = dt;
          }
        }
        if (d.l > 0.4) drawDrip(d);
      }
      for (const f of falling) {
        f.age += dt;
        f.v += 760 * dt;
        f.y += f.v * dt;
        const gone = (f.y - f.from) / (view.h - f.from);
        const r = f.r * (1 - Math.max(0, gone) ** 4);
        if (r > 0.3) tear(g, f.x, f.y, r, r * (1.9 + 1.7 * Math.exp(-9 * f.age)));
      }
      drips = drips.filter((d) => !(d.torn && d.l <= 0.4));
      falling = falling.filter((f) => f.y < view.h);
    },
  };
}

function thread(pool) {
  const view = layer(main, 'vein');
  const { g } = view;
  const X = 30;
  const GAP = 1;
  const states = knots.map(() => ({ rest: 5.5, s: 0, v: 0, blood: 0, hold: 0 }));
  let drops = [];
  let sum = new Float32Array(1);
  let bead = null;
  let feed = 0.4;

  // Bumps add up as cubes, so touching blobs flow into each other.
  function bump(y, r, up = 1, down = 1) {
    const a = Math.max(0, Math.floor((y - r * up * 2.2) / GAP));
    const b = Math.min(sum.length - 1, Math.ceil((y + r * down * 2.2) / GAP));
    for (let i = a; i <= b; i++) {
      const d = i * GAP - y;
      const w = r * Math.exp(-(Math.abs(d / (r * (d < 0 ? up : down))) ** 3.4) * 1.15);
      sum[i] += w * w * w;
    }
  }

  return {
    measure() {
      view.w = X * 2;
      view.h = main.offsetHeight + 24;
      view.size(view.w, view.h);
      sum = new Float32Array(Math.ceil(view.h / GAP) + 1);
      drops = drops.filter((d) => d.y < view.h);
    },
    step(dt) {
      const end = main.offsetHeight;
      feed -= dt;
      if (feed < 0) {
        feed = rand(1.9, 2.9);
        drops.push({ y: -12, v: 120, r: rand(3.6, 4.8), next: 0 });
      }

      const want = goal();
      bead ??= want;
      const move = (want - bead) * (1 - Math.exp(-9 * dt));
      bead += move;
      const rush = Math.min(1.6, Math.abs(move / Math.max(dt, 0.001)) / 900);
      const now = mark(bead);

      for (const d of drops) {
        d.v += (58 * d.r - d.v) * 2.4 * dt;
        d.y += d.v * dt;
        if (d.next < centers.length && d.y >= centers[d.next]) {
          const k = states[d.next];
          k.blood = Math.min(6.5, Math.cbrt(k.blood ** 3 + d.r ** 3));
          k.hold = Math.min(k.hold, 0.25);
          k.v += 62;
          d.dead = true;
        } else if (d.y > end) {
          pool.splash(d.r);
          d.dead = true;
        }
      }
      states.forEach((k, i) => {
        k.rest += ((i === now ? 9 : 5.5) - k.rest) * 7 * dt;
        k.v += (-210 * k.s - 8 * k.v) * dt;
        k.s += k.v * dt;
        if (!k.blood) return;
        k.hold += dt;
        if (k.hold < 0.95) return;
        drops.push({ y: centers[i] + 15, v: 24, r: k.blood, next: i + 1 });
        k.blood = 0;
        k.hold = 0;
        k.v -= 46;
      });
      drops = drops.filter((d) => !d.dead);

      sum.fill(1.5 ** 3);
      states.forEach((k, i) => {
        bump(centers[i], Math.max(3, k.rest + k.s + k.blood * 0.25));
        if (k.blood) bump(centers[i] + 15 * (k.hold / 0.95) ** 2, k.blood);
      });
      for (const d of drops) bump(d.y, d.r, 1.1 + d.v / 110, 0.95);
      const ahead = want < bead;
      bump(bead, 7.5 - rush * 1.6, 1 + (ahead ? 0 : rush * 3), 1 + (ahead ? rush * 3 : 0));

      g.clearRect(0, 0, view.w, view.h);
      g.fillStyle = RED;
      column(g, X, 0, (sum.length - 1) * GAP, GAP, (y) => Math.cbrt(sum[Math.round(y / GAP)]));
      if (rush < 0.3) glint(g, X, bead, 8);
      states.forEach((k, i) => k.rest > 7.5 && Math.abs(centers[i] - bead) > 20 && glint(g, X, centers[i], k.rest + k.s));
    },
  };
}

function basin() {
  const box = document.createElement('div');
  box.className = 'pool';
  document.body.append(box);
  const view = layer(box, 'blood');
  const { g } = view;
  const GAP = 6;
  const LEVEL = 170;
  let h = new Float32Array(1);
  let v = new Float32Array(1);
  let drops = [];
  let x = 0;
  let time = 0;
  let fill = RED;

  function push(at, force, wide = 2.6) {
    const c = at / GAP;
    const a = Math.max(0, Math.floor(c - wide * 3));
    const b = Math.min(v.length - 1, Math.ceil(c + wide * 3));
    for (let i = a; i <= b; i++) v[i] -= force * Math.exp(-(((i - c) / wide) ** 2));
  }

  return {
    measure() {
      view.w = box.clientWidth;
      view.h = box.clientHeight;
      view.size(view.w, view.h);
      const n = Math.ceil(view.w / GAP) + 2;
      if (n !== h.length) {
        h = new Float32Array(n);
        v = new Float32Array(n);
      }
      x = main.offsetLeft + parseFloat(getComputedStyle(main, '::before').left) + 1;
      fill = g.createLinearGradient(0, LEVEL, 0, view.h);
      fill.addColorStop(0, RED);
      fill.addColorStop(1, '#5c0c18');
    },
    splash(r) {
      if (!view.seen) return;
      push(x, r * 92);
      const count = Math.round(r * 1.4);
      for (let i = 0; i < count; i++) {
        drops.push({ x: x + rand(-5, 5), y: LEVEL - 6, vx: rand(-95, 95), vy: -rand(110, 150 + r * 26), r: rand(1.4, 1.8 + r * 0.45) });
      }
    },
    stir() {
      if (!view.seen) return;
      const at = view.canvas.getBoundingClientRect();
      if (pointer.y > at.top + LEVEL - 40) push(pointer.x - at.left, Math.min(60, pointer.speed * 2.5), 5);
    },
    step(dt) {
      if (!view.seen) return;
      time += dt;
      const rounds = Math.max(1, Math.ceil(dt * 240));
      const q = dt / rounds;
      const n = h.length;
      for (let s = 0; s < rounds; s++) {
        for (let i = 0; i < n; i++) {
          const pull = h[i ? i - 1 : i] + h[i < n - 1 ? i + 1 : i] - 2 * h[i];
          v[i] += (pull * 1700 - 10 * h[i] - 1.5 * v[i]) * q;
        }
        for (let i = 0; i < n; i++) h[i] += v[i] * q;
      }
      g.clearRect(0, 0, view.w, view.h);
      g.fillStyle = RED;
      for (const d of drops) {
        d.vy += 620 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.vy > 0 && d.y > LEVEL) {
          push(d.x, d.r * 20, 1.6);
          d.dead = true;
          continue;
        }
        const long = Math.min(0.7, Math.hypot(d.vx, d.vy) / 420);
        g.beginPath();
        g.ellipse(d.x, d.y, d.r * (1 + long), d.r * (1 - long * 0.35), Math.atan2(d.vy, d.vx), 0, Math.PI * 2);
        g.fill();
      }
      drops = drops.filter((d) => !d.dead);

      const top = (i) => {
        const px = i * GAP;
        const calm = Math.sin(px / 90 + time * 0.9) * 1.6 + Math.sin(px / 37 - time * 1.3) * 0.8;
        return LEVEL - h[i] - calm - 9 * Math.exp(-Math.abs(px - x) / 10);
      };
      const line = new Path2D();
      line.moveTo(-GAP, top(0));
      for (let i = 0; i < n - 1; i++) line.quadraticCurveTo(i * GAP, top(i), (i + 0.5) * GAP, (top(i) + top(i + 1)) / 2);
      const body = new Path2D(line);
      body.lineTo(view.w + GAP, view.h);
      body.lineTo(-GAP, view.h);
      g.fillStyle = fill;
      g.fill(body);
      g.save();
      g.clip(body);
      g.translate(0, 5);
      g.globalAlpha = 0.55;
      g.strokeStyle = LIGHT;
      g.lineWidth = 1.5;
      g.stroke(line);
      g.restore();
    },
  };
}

if (still) {
  const update = () => mark(goal());
  addEventListener('scroll', update, { passive: true });
  new ResizeObserver(() => {
    measureKnots();
    update();
  }).observe(main);
} else {
  measureKnots();
  document.documentElement.classList.add('live');
  const pool = basin();
  const vein = thread(pool);
  const drips = title();
  let width = 0;
  new ResizeObserver(() => {
    measureKnots();
    vein.measure();
    pool.measure();
    if (width !== main.offsetWidth) drips.measure();
    width = main.offsetWidth;
  }).observe(document.body);
  addEventListener('pointermove', (e) => {
    pointer.speed = Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y);
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pool.stir();
  }, { passive: true });
  let last = performance.now();
  requestAnimationFrame(function frame(now) {
    const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
    last = now;
    drips.step(dt);
    vein.step(dt);
    pool.step(dt);
    requestAnimationFrame(frame);
  });
}
