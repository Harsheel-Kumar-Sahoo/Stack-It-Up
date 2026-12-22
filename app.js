const $ = (s, r = document) => r.querySelector(s);
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild };
const svg = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
   home: 'M3 11l9-8 9 8v10H3z', learn: 'M4 4h14v16H4zM8 8h6', missions: 'M5 21V4h13l-3 4 3 4H5', challenge: 'M12 3l3 6 6 1-4.500 4 1 7-5.500-3-5.500 3 1-7L3 10l6-1z', try: 'M7 4l13 8-13 8z', downloads: 'M12 3v12M7 10l5 5 5-5M5 21h14',
   left: 'M20 12H4M10 6l-6 6 6 6', right: 'M4 12h16M14 6l6 6-6 6', up: 'M12 20V4M6 10l6-6 6 6', down: 'M12 4v16M6 14l6 6 6-6', cw: 'M20 12a8 8 0 1 1-3-6M18 2v5h-5', ccw: 'M4 12a8 8 0 1 0 3-6M6 2v5h5'
};
// Face order: top, bottom, front, right, back, left
const TURN = { left: [0, 1, 3, 4, 5, 2], right: [0, 1, 5, 2, 3, 4], up: [2, 4, 1, 3, 0, 5], down: [4, 2, 0, 3, 1, 5] };
const FROM = { left: 'rotateY(90deg)', right: 'rotateY(-90deg)', up: 'rotateX(-90deg)', down: 'rotateX(90deg)' };
const SIDES = ['Front', 'Right', 'Back', 'Left'];
const BOOK = { n: ['Red', 'Blue', 'Yellow', 'Purple'], c: ['#e5484d', '#3b8ed0', '#f2c94c', '#8e5bb5'], s: ['', '', '', ''] };
const MINE = {
   n: ['Star', 'Circle', 'Triangle', 'Square'], c: ['#f28c28', '#2a9d8f', '#e56b9f', '#8ab833'],
   s: ['M12 3l3 6 6 1-4.500 4 1 7-5.500-3-5.500 3 1-7L3 10l6-1z', 'M12 4a8 8 0 1 0 .1 0z', 'M12 4l9 16H3z', 'M5 5h14v14H5z']
};
const paint = (k, v) => v == null ? ['#fff', ''] : [k.c[v], k.s[v] ? `<svg viewBox="0 0 24 24" fill="#fff" stroke="#1F3F52" stroke-width="1.500"><path d="${k.s[v]}"/></svg>` : ''];
const name = (k, v) => v == null ? 'blank' : k.n[v];
const sq = (k, v, tag = 'div', extra = '') => { const [c, s] = paint(k, v); return `<${tag} class="sq" style="background:${c}" title="${name(k, v)}" aria-label="${name(k, v)}" ${extra}>${s || (v == null ? '' : k.n[v][0])}</${tag}>` };
const turn = (c, d) => TURN[d].map(i => c[i]);
const rnd = () => [0, 1, 2, 3].sort(() => Math.random() - .5);
function puzzle(n = 4) {
   const sides = [0, 1, 2, 3].map(() => { const c = rnd(); return Array.from({ length: n }, (_, i) => c[i % 4]).sort(() => Math.random() - .5) });
   return Array.from({ length: n }, (_, i) => { let c = [Math.random() * 4 | 0, Math.random() * 4 | 0, ...sides.map(x => x[i])]; for (let j = 0; j < 9; j++)c = turn(c, Object.keys(TURN)[Math.random() * 4 | 0]); return c })
}
const ALL = (() => { const seen = new Map(), q = [[0, 1, 2, 3, 4, 5]]; while (q.length) { const p = q.pop(), k = p.join(''); if (!seen.has(k)) { seen.set(k, p); for (const d in TURN) q.push(turn(p, d)) } } return [...seen.values()] })();
// Even rule: on each side, shape counts differ by at most 1 (for 4 cubes: all different).
function solve(cubes) {
   const n = cubes.length, q = n / 4 | 0, r = n % 4, out = [], cnt = [0, 1, 2, 3].map(() => [0, 0, 0, 0]), big = [0, 0, 0, 0], max = q + (r ? 1 : 0); let nodes = 0;
   const go = i => {
      if (i == n) return true; for (const p of [...ALL].sort(() => Math.random() - .5)) {
         if (++nodes > 600000) return false; const c = p.map(j => cubes[i][j]), b = c.slice(2);
         if (b.some((v, s) => cnt[s][v] + 1 > max || (r && cnt[s][v] == q && big[s] == r))) continue; out[i] = c; b.forEach((v, s) => { if (++cnt[s][v] > q && r) big[s]++ }); if (go(i + 1)) return true; b.forEach((v, s) => { if (cnt[s][v]-- > q && r) big[s]-- })
      } return false
   };
   if (n <= 6) return go(0) ? out : null;
   /* Big towers: keep improving one cube at a time until every side is even */
   const cur = cubes.map(c => [...c]), have = [0, 1, 2, 3].map(s => [0, 1, 2, 3].map(v => cur.filter(c => c[s + 2] == v).length));
   const even = () => have.every(h => Math.max(...h) - Math.min(...h) <= (r ? 1 : 0));
   for (let t = 0; t < 200000; t++) {
      if (even()) return cur; const i = Math.random() * n | 0; cur[i].slice(2).forEach((v, s) => have[s][v]--); let best = 1e9, pick;
      for (const p of ALL) { const c = p.map(j => cubes[i][j]), cost = c.slice(2).reduce((a, v, s) => a + 2 * have[s][v] + 1, 0) + Math.random() * (t % 500 < 20 ? 20 : .5); if (cost < best) { best = cost; pick = c } }
      cur[i] = pick; pick.slice(2).forEach((v, s) => have[s][v]++)
   } return null
}
const sideOk = (cubes, stack, s) => { if (stack.length != cubes.length) return false; const c = [0, 0, 0, 0]; stack.forEach(i => c[cubes[i][s + 2]]++); const t = cubes.length < 4 ? c.filter(x => x) : c; return Math.max(...t) - (cubes.length < 4 ? 1 : Math.min(...t)) <= (cubes.length < 4 ? 0 : 1) };

/* One tower component used by every activity. stack lists cube numbers from bottom to top. */
function Tower(root, o) {
   const k = o.kit || BOOK; let cubes, stack, hist, turns, sel = null; const start = () => { cubes = o.cubes.map(c => [...c]); stack = [...(o.stack || [])]; hist = []; turns = 0 }; start(); const N = cubes.length, Z = N > 4 ? .6 : 1, H = N > 4 ? Math.round((N * 78 + 200) * Z) : 440;
   root.innerHTML = `<div class="lab"><div><div class="stage"><div class="inner" style="height:${H}px"><div class="scene" style="top:${N > 4 ? H - 150 * Z : 220}px;transform:scale(${Z}) rotateX(-22deg) rotateY(-32deg)"><div class="floor"></div><div class="spin"></div></div></div></div><div class="turns">
 <button class="btn" data-a="ccw">${svg(I.ccw)}Anticlockwise</button><button class="btn" data-a="cw">${svg(I.cw)}Clockwise</button></div></div>
 <div><h3>What to do</h3><p>${o.help || 'Drag a cube onto the floor, or tap it. Tap a cube in the tower to turn it.'}</p><div class="tray"></div><p class="msg" role="status"></p><div class="sides"></div>
 ${N > 4 ? '<button class="btn alt" data-a="all">Add all cubes</button>' : ''}<button class="btn" data-a="undo">Go back one step</button><button class="btn" data-a="reset">Restart</button></div></div>`;
   const spin = $('.spin', root), msg = $('.msg', root), stage = $('.stage', root);
   const anim = (e, from) => { e.style.transition = 'none'; e.style.transform += ' ' + from; e.offsetWidth; e.style.transition = 'transform .5s'; e.style.transform = e.style.transform.replace(' ' + from, '') };
   function render(note) {
      spin.innerHTML = ''; stack.forEach((n, lv) => {
         const b = el(`<button class="cube" aria-label="Cube ${n + 1}, level ${lv + 1}. Front ${name(k, cubes[n][2])}. Open to turn."></button>`);
         b.style.transform = `translateY(${84 - lv * 78}px)`; b.style.transformStyle = 'preserve-3d';
         ['rotateX(90deg)', 'rotateX(-90deg)', '', 'rotateY(90deg)', 'rotateY(180deg)', 'rotateY(-90deg)'].forEach((t, f) => { const [c, s] = paint(k, cubes[n][f]); b.insertAdjacentHTML('beforeend', `<span class="face" style="background:${c};transform:${t} translateZ(38px)">${s}</span>`) });
         b.onclick = () => open(n); b.dataset.n = n; spin.append(b)
      });
      const tray = $('.tray', root); tray.innerHTML = ''; cubes.forEach((c, n) => {
         if (stack.includes(n)) return; const b = el(`<button class="btn chip">Cube ${n + 1} ${sq(k, c[2], 'span')}</button>`); let at;
         b.onpointerdown = e => { at = [e.clientX, e.clientY]; b.setPointerCapture(e.pointerId) };
         b.onpointermove = e => { if (at) b.style.transform = `translate(${e.clientX - at[0]}px,${e.clientY - at[1]}px)` };
         b.onpointerup = e => {
            const moved = at && Math.hypot(e.clientX - at[0], e.clientY - at[1]) > 8, r = stage.getBoundingClientRect(); at = null; b.style.transform = '';
            if (moved && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) add(n); else if (!moved) add(n)
         };
         b.onclick = e => { if (e.detail == 0) add(n) }; b.onpointercancel = () => { at = null; b.style.transform = '' }; tray.append(b)
      });
      const show = o.show ? o.show() : [0, 1, 2, 3]; let done = 0;
      $('.sides', root).innerHTML = SIDES.map((t, s) => {
         if (!show.includes(s)) return `<div class="side">${t}<br>Locked</div>`; const ok = sideOk(cubes, stack, s); done += ok;
         const v = stack.map(n => cubes[n][s + 2]), over = k.n.filter((_, x) => v.filter(y => y == x).length > Math.ceil(N / 4));
         return `<div class="side ${ok ? 'ok' : ''}">${t}<div class="${N > 4 ? 'mini' : ''}">${[...v].reverse().map(x => sq(k, x)).join('')}</div>${N > 4 ? `<small>${k.n.map((m, x) => m + ' ' + v.filter(y => y == x).length).join(', ')}</small><br>` : ''}<small>${ok ? 'Ready' : over.length ? 'Too many: ' + over.join(', ') : 'Keep building'}</small></div>`
      }).join('');
      msg.textContent = `${note || ''} ${done} of ${show.length} sides solved.`; msg.className = 'msg ' + (done == show.length ? 'ok-t' : '');
      $('[data-a=undo]', root).disabled = !hist.length; o.on && o.on({ cubes, stack, done, turns, all: done == show.length })
   }
   const save = () => hist.push(JSON.stringify([cubes, stack]));
   function add(n) { save(); stack.push(n); render(`Cube ${n + 1} added.`) }
   function open(n) {
      sel = n; const d = $('#dlg'), c = cubes[n], B = (x, t) => `<button class="btn" data-t="${x}" aria-label="Turn ${x}">${svg(I[x])}${t}</button>`;
      d.innerHTML = `<h2>Turn cube ${n + 1}</h2><div class="pad"><span></span>${B('up', 'Up')}<span></span>${B('left', 'Left')}<div>Front${sq(k, c[2])}</div>${B('right', 'Right')}<span></span>${B('down', 'Down')}<span></span></div>
  <div class="sides">${['Top', 'Bottom', 'Right', 'Back', 'Left'].map((t, i) => `<div>${t}${sq(k, c[[0, 1, 3, 4, 5][i]])}</div>`).join('')}</div>
  <button class="btn" data-m="1">Move higher</button><button class="btn" data-m="-1">Move lower</button><button class="btn" data-m="0">Take out</button><br><button class="btn alt" data-x>Done</button>`;
      d.onclick = e => {
         const b = e.target.closest('button'); if (!b) return; const { t, m } = b.dataset;
         if (t) { save(); cubes[n] = turn(cubes[n], t); turns++; render(`Cube ${n + 1} turned ${t}.`); const x = $(`[data-n="${n}"]`, spin); x && anim(x, FROM[t]); open(n); $(`[data-t=${t}]`, d).focus() }
         else if (m !== undefined) { const i = stack.indexOf(n), j = i + +m; if (+m && (j < 0 || j >= stack.length)) return; save(); stack.splice(i, 1); if (+m) stack.splice(j, 0, n); d.close(); render(`Cube ${n + 1} ${+m ? 'moved' : 'taken out'}.`) }
         else d.close()
      };
      d.onkeydown = e => { const x = e.key.startsWith('Arrow') && e.key.slice(5).toLowerCase(); if (x) { e.preventDefault(); $(`[data-t=${x}]`, d).click() } };
      if (!d.open) d.showModal()
   }
   root.onclick = e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      if (a == 'cw' || a == 'ccw') { const d = a == 'cw' ? 'left' : 'right'; save(); cubes = cubes.map(c => turn(c, d)); render('Tower turned.'); anim(spin, FROM[d]) }
      if (a == 'all') { save(); cubes.forEach((_, i) => stack.includes(i) || stack.push(i)); render('All cubes added.') }
      if (a == 'undo') { [cubes, stack] = JSON.parse(hist.pop()); render('Went back one step.') }
      if (a == 'reset') { start(); render('Started again.') }
   };
   render(); const st = $('.stage', root); st.scrollTop = st.scrollHeight; return { render, get: () => ({ cubes, stack }), moveTop() { save(); stack.unshift(stack.pop()); render('Top cube moved to the bottom. Each side has the same colours, in a new order.') } }
}

/* Colour the four cube nets */
const POS = [[1, 2], [3, 2], [2, 2], [2, 3], [2, 4], [2, 1]];
function Painter(root, k, use, size) {
   let cubes, cur = 0; let N = 4; const blank = () => Array.from({ length: N }, () => Array(6).fill(null)); cubes = blank();
   const draw = note => {
      root.innerHTML = `${size ? `<p><label><b>How many cubes? (1 to 40)</b> <input type="number" min="1" max="40" value="${N}" style="font:inherit;width:90px;padding:10px"></label></p>` : ''}<p>Pick a ${k === BOOK ? 'colour' : 'shape'}, then tap the squares.</p><div>${k.n.map((n, i) => `<button class="btn" data-p="${i}" aria-pressed="${i == cur}">${sq(k, i, 'span')}${n}</button>`).join('')}</div>
  <div class="nets">${cubes.map((c, n) => `<div><h3>Cube ${n + 1}</h3><div class="net">${c.map((v, f) => sq(k, v, 'button', `data-c="${n}" data-f="${f}" style-pos`).replace('style="', `style="grid-area:${POS[f][0]}/${POS[f][1]};`)).join('')}</div></div>`).join('')}</div>
  <button class="btn" data-fill>Fill for me</button><button class="btn" data-clear>Clear</button><button class="btn alt" data-use>Make my cubes</button><p class="msg" role="status">${note || ''}</p>`
   };
   root.onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset; let note = '';
      if (d.p) cur = +d.p; else if (d.c) { cubes[d.c][d.f] = cur; note = `Cube ${+d.c + 1} painted ${k.n[cur]}.` } else if ('fill' in d) { cubes = puzzle(N); note = 'Cubes filled. A solution exists.' } else if ('clear' in d) cubes = blank();
      else if ('use' in d) { const left = cubes.flat().filter(v => v == null).length; if (left) note = `${left} squares are still blank.`; else if (!solve(cubes)) note = 'I could not find a solution. Change some squares and try again.'; else return use(cubes) }
      draw(note); const same = d.c ? `[data-c="${d.c}"][data-f="${d.f}"]` : d.p ? `[data-p="${d.p}"]` : ''; same && $(same, root).focus()
   };
   root.onchange = e => { if (e.target.type != 'number') return; N = Math.min(40, Math.max(1, Math.round(+e.target.value) || 4)); const old = cubes; cubes = blank().map((c, i) => old[i] || c); draw(`Now ${N} cubes.`) };
   draw()
}

const card = (h, t, d) => `<a class="card" href="#${h}"><h2>${svg(I[h])} ${t}</h2>${d}</a>`;
const choice = (q, opts, right, why) => {
   const n = el(`<div class="panel"><b>${q}</b><div>${opts.map(x => `<button class="btn">${x}</button>`).join('')}</div><p class="msg" role="status"></p></div>`);
   n.onclick = e => { const b = e.target.closest('button'); if (!b) return; const ok = right == null || b.textContent == right, m = $('.msg', n); m.textContent = right == null ? why : ok ? 'Yes! ' + why : 'Not yet. Look again and try another.'; m.className = 'msg ' + (ok ? 'ok-t' : 'bad-t') }; return n
};
const tabs = (root, names, locked, pick) => {
   const bar = el('<div></div>'), body = el('<div></div>'); root.append(bar, body); let cur = 0;
   const draw = () => { bar.innerHTML = names.map((n, i) => `<button class="btn" data-i="${i}" aria-pressed="${i == cur}" ${locked(i) ? 'disabled' : ''}>${n}</button>`).join('') };
   const go = i => { cur = i; draw(); body.innerHTML = ''; const d = el('<div></div>'); body.append(d); pick(i, d) }; bar.onclick = e => { const b = e.target.closest('[data-i]'); b && go(+b.dataset.i) }; go(0); return draw
};

const PAGES = {
   home(m) { m.innerHTML = `<h1>Stack It Up</h1><p>Four colourful cubes. One tall tower. Can every side show four different colours?</p><div class="cards">${card('learn', 'Learn', 'Rules and examples')}${card('missions', 'Missions', 'Build and solve the tower')}${card('challenge', 'Challenge', 'See and solve puzzles')}${card('try', 'Try It', 'Make your own puzzle')}</div>` },
   learn(m) {
      m.innerHTML = `<h1>Learn</h1><div class="panel"><h2>One important rule</h2><p>Stack four cubes. From the front, right, back and left, each colour appears only once.</p><p>You may turn or move a cube. Do not change its colours.</p></div><h3>Step by step</h3><div id="ex"></div><div id="q"></div>
 <h3>Think like a computer</h3><div class="cards">${[['Break it into parts', 'Check one side, then another.'], ['Spot the pattern', 'Notice colours that repeat or are missing.'], ['Follow a process', 'Build, check, turn and check again.'], ['Debug', 'Find where the rule is not working and fix it.']].map(x => `<div class="card"><h2>${x[0]}</h2>${x[1]}</div>`).join('')}</div>`;
      const good = solve(puzzle()), bad = good.map((c, i) => i == 3 ? turn(c, 'left') : c); let s = 0; const steps = ['Choose one cube for the bottom.', 'Add a second cube. Check the front and right.', 'Add the third cube.', 'Add the fourth cube. Is any colour repeated?', 'Turn one cube. Now check all four sides again.'];
      const show = () => {
         const e = $('#ex', m); e.innerHTML = '<p class="msg"></p><div></div><button class="btn alt">' + (s < 4 ? 'Next step' : 'Start again') + '</button>'; $('p', e).textContent = `Step ${s + 1}: ${steps[s]}`;
         Tower(e.children[1], { cubes: s < 4 ? bad : good, stack: [0, 1, 2, 3].slice(0, s + 1), help: 'Look at the four side columns. You can tap a cube and turn it too.' }); e.lastChild.onclick = () => { s = (s + 1) % 5; show() }
      }; show();
      $('#q', m).append(choice('Warm up: you turn only the top cube. Which cube can show a new front colour?', ['Top cube', 'Bottom cube'], 'Top cube', 'Only the cube you turn changes.'))
   },
   missions(m) {
      m.innerHTML = '<h1>Missions</h1>'; let cubes = null, solved1 = false, redraw;
      redraw = tabs(m, ['Mission 1', 'Mission 2', 'Mission 3'], i => i && !solved1, (i, d) => {
         if (i == 0) {
            d.innerHTML = '<h2>Colour, then build</h2><p>Colour every face of the four cubes. Then solve the tower. Solve it to open Missions 2 and 3.</p><div></div>'; const box = d.lastChild;
            const build = () => {
               box.innerHTML = '<button class="btn">Colour the cubes again</button><div></div>'; box.firstChild.onclick = () => { box.onclick = null; cubes = null; d.innerHTML = ''; const p = el('<div></div>'); d.append(p); Painter(p, BOOK, c => { cubes = c; p.remove(); d.append(box); build() }) };
               Tower(box.lastChild, { cubes, on: s => { if (s.all && !solved1) { solved1 = true; redraw() } } })
            };
            if (cubes) build(); else Painter(box, BOOK, c => { cubes = c; const n = el('<div></div>'); box.replaceWith(n); d.innerHTML = ''; d.append(box); box.onclick = null; build() })
         }
         if (i == 1) {
            let step = 0; const shows = [[0], [0, 1], [0, 1, 2, 3]], text = ['Make the front show four different colours.', 'Keep the front. Now make the right side work too.', 'Now check the back and left. Stuck? Go back one step.'];
            d.innerHTML = '<h2>Think like a puzzle solver</h2><p class="hand"></p><button class="btn alt" disabled>Open next step</button><div></div>'; const p = $('p', d), nx = $('button', d); p.textContent = text[0];
            const t = Tower(d.lastChild, { cubes, show: () => shows[step], on: s => nx.disabled = !s.all || step == 2 }); nx.onclick = () => { step++; p.textContent = text[step]; t.render('New side opened.') }
         }
         if (i == 2) {
            tabs(d, ['One side first', 'Two-side team', 'Tower detective', 'New place'], () => false, (j, e) => {
               if (j < 2) {
                  e.innerHTML = `<p>${j ? 'Make both the front and right sides work.' : 'Make the front work. Count your turns.'}</p><div></div><p class="msg"></p>`; Tower(e.children[1], { cubes, show: () => j ? [0, 1] : [0], on: s => e.lastChild.textContent = `Turns tried: ${s.turns}` });
                  j && e.append(choice('Which cube was hardest to place?', ['Cube 1', 'Cube 2', 'Cube 3', 'Cube 4'], null, 'Tell your partner why.'))
               }
               else {
                  const good = solve(cubes); if (j == 2) {
                     let bad = good.map(c => [...c]); bad[1] = turn(bad[1], 'left'); if ([0, 1, 2, 3].every(s => sideOk(bad, [0, 1, 2, 3], s))) bad[1] = turn(bad[1], 'up');
                     e.innerHTML = '<p>Another pair built this. Find the repeated colour and fix the tower.</p><div></div>'; Tower(e.lastChild, { cubes: bad, stack: [0, 1, 2, 3] })
                  }
                  else {
                     e.innerHTML = '<p>Move the top cube to the bottom. Watch the side columns.</p><button class="btn alt">Move top to bottom</button><div></div>'; const t = Tower(e.lastChild, { cubes: good, stack: [0, 1, 2, 3] }); $('button', e).onclick = () => t.moveTop();
                     e.append(choice('Did any side get a repeated colour?', ['Yes', 'No'], 'No', 'Only the order changed.'))
                  }
               }
            });
            d.insertAdjacentHTML('beforeend', '<div class="panel"><h2>Talk about it</h2><ol><li>Which side was easiest to solve? Why?</li><li>What did you do when two colours matched?</li><li>Did turning one cube help every side?</li><li>How did your partner help you notice a problem?</li><li>What would you tell a new puzzle solver to try?</li></ol></div>')
         }
      })
   },
   challenge(m) {
      m.innerHTML = '<h1>Challenge</h1><h3>1. Finish the side</h3><p>This side has a repeat.</p><div style="display:flex;gap:6px">' + [0, 1, 0, 2].map(v => sq(BOOK, v)).join('') + '</div>';
      m.append(choice('Are these all different colours?', ['Yes', 'Not yet'], 'Not yet', 'One colour is there twice.'), choice('Which colour repeats?', BOOK.n, 'Red', 'Red is there twice.'), choice('Which colour is missing?', BOOK.n, 'Purple', 'Change one Red to Purple.'));
      m.insertAdjacentHTML('beforeend', '<h3>2. Plan the next move</h3><p>Three cubes are ready. Add Cube 4, then turn it so all four sides work.</p><div></div>');
      const c = solve(puzzle()); c[3] = turn(turn(c[3], 'up'), 'left'); Tower(m.lastChild, { cubes: c, stack: [0, 1, 2] })
   },
   try(m) {
      const h = location.hash.split('=')[1]; m.innerHTML = '<h1>Shape tower</h1><div></div>'; const box = m.lastChild;
      const play = cubes => {
         const code = cubes.flat().join(''), N = cubes.length, url = location.href.split('#')[0] + '#try=' + code; box.onclick = box.onchange = null;
         box.innerHTML = `<p>${N < 4 ? 'Each side needs all different shapes.' : N == 4 ? 'Each side needs four different shapes.' : 'On each side, use the four shapes as equally as you can. Counts may differ by only 1.'} Send the link to another pair.</p><p><input readonly aria-label="Puzzle link" value="${url}" style="width:100%;padding:12px;font:inherit"></p><button class="btn alt">Copy link</button><a class="btn" href="#try" data-new>Make a new puzzle</a><div></div>`;
         $('button', box).onclick = e => { const b = e.currentTarget; $('input', box).select(); navigator.clipboard?.writeText(url).then(() => b.textContent = 'Copied', () => b.textContent = 'Copy the selected link') };
         $('[data-new]', box).onclick = () => { if (location.hash == '#try') setTimeout(route) };
         Tower(box.lastElementChild, { kit: MINE, cubes })
      };
      if (/^([0-3]{6}){1,40}$/.test(h || '')) play(h.match(/.{6}/g).map(x => [...x].map(Number))); else Painter(box, MINE, play, true)
   },
   downloads(m) { m.innerHTML = `<h1>Downloads</h1><div class="cards">${[['stack-it-up-chapter.pdf', 'Chapter PDF', 'The full chapter'], ['cube-net-template.pdf', 'Cube net template', 'Print, colour, cut and fold']].map(f => `<a class="card" href="downloads/${f[0]}" download><h2>${svg(I.downloads)} ${f[1]}</h2>${f[2]}</a>`).join('')}</div>` }
};
function route() {
   const p = location.hash.slice(1).split('=')[0] || 'home', key = PAGES[p] ? p : 'home', m = $('#main'), n = el('<div></div>'); $('#dlg').close(); m.innerHTML = ''; m.append(n);
   $('#nav').innerHTML = ['home', 'learn', 'missions', 'challenge', 'try', 'downloads'].map(x => `<a href="#${x}" ${x == key ? 'aria-current="page"' : ''}>${svg(I[x])}${x == 'try' ? 'Try It' : x[0].toUpperCase() + x.slice(1)}</a>`).join(''); PAGES[key](n); const nx = { learn: ['missions', 'Missions'], missions: ['challenge', 'Challenge'], challenge: ['try', 'Try It'], try: ['downloads', 'Downloads'] }[key];
   if (nx) m.append(el(`<p style="text-align:right"><a class="btn alt" href="#${nx[0]}">Next: ${nx[1]} ${svg(I.right)}</a></p>`)); scrollTo(0, 0)
}
addEventListener('hashchange', route); route();