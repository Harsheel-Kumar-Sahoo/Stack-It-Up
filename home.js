/* Load after app.js: new home screen + mobile menu */
const heroCube = i => `<div class="hcube" style="top:${(3 - i) * 66}px">${
   // front, right, back, left: every side of the tower shows four different colours
   [0, 1, 2, 3].map(s => `<span class="face" style="background:${BOOK.c[(i + s) % 4]};transform:rotateY(${s * 90}deg) translateZ(32px)"></span>`).join('')
}<span class="face" style="background:${BOOK.c[(i + 2) % 4]};transform:rotateX(90deg) translateZ(32px)"></span></div>`;

const miniNet = `<div class="vis vnet">${[[1, 2], [3, 2], [2, 2], [2, 3], [2, 4], [2, 1]].map(([r, c], f) => `<i style="grid-area:${r}/${c};background:${BOOK.c[f % 4]}"></i>`).join('')}</div>`;
const miniTurn = `<div class="vis vturn">${svg(I.ccw)}<i style="background:${BOOK.c[1]}"></i>${svg(I.cw)}</div>`;
const miniSide = `<div class="vis vside">${BOOK.c.map(c => `<i style="background:${c}"></i>`).join('')}</div>`;

PAGES.home = m => {
   m.innerHTML = `<div class="hero"><div><h1>Stack It Up</h1><p>Four colourful cubes. One tall tower. Can every side show four different colours?</p><a class="btn alt" href="#missions">Start building</a><a class="btn" href="#learn">See the rules</a></div>
  <div class="heroart" role="img" aria-label="A turning tower of four cubes in red, blue, yellow and purple"><div class="hscene"><div class="hspin">${[0, 1, 2, 3].map(heroCube).join('')}</div></div></div></div>
  <h3>How to play</h3><ol class="steps">
  <li>${miniNet}<b>Colour the cubes</b><span>Paint all six faces of each cube.</span></li>
  <li>${miniTurn}<b>Stack and turn</b><span>Build the tower and turn cubes.</span></li>
  <li>${miniSide}<b>Check every side</b><span>No colour may repeat on a side.</span></li></ol>
  <div class="cards">${card('learn', 'Learn', 'Rules and examples')}${card('missions', 'Missions', 'Build and solve the tower')}${card('challenge', 'Challenge', 'See and solve puzzles')}${card('try', 'Try It', 'Make your own puzzle')}</div>`;
};

const menuBtn = el('<button class="menu" aria-expanded="false" aria-controls="nav">☰ Menu</button>');
$('#nav').before(menuBtn);
const setMenu = open => {
   menuBtn.setAttribute('aria-expanded', open);
   menuBtn.textContent = open ? '✕ Close' : '☰ Menu';
   $('#nav').classList.toggle('open', open);
};
menuBtn.onclick = () => setMenu(menuBtn.getAttribute('aria-expanded') != 'true');
$('#nav').addEventListener('click', e => e.target.closest('a') && setMenu(false));
addEventListener('hashchange', () => setMenu(false));
addEventListener('keydown', e => { if (e.key == 'Escape' && $('#nav').classList.contains('open')) { setMenu(false); menuBtn.focus() } });
route();