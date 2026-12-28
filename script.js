const $ = id => document.getElementById(id);
const bow = $('bow'), arrow = $('arrow'), string = $('string'), yes = $('yes'), no = $('no');

// Pixel cat: # = black, o = eye, p = pink
['#.........#', '##.......##', '###########', '##o#####o##', '###########',
 '#####p#####', '###ppppp###', '.#########.', '..#######..'].forEach((row, y) =>
  [...row].forEach((ch, x) => {
    if (ch !== '.') $('cat').innerHTML += `<rect x="${x}" y="${y}" width="1" height="1"
      fill="${{ '#': '#231a22', o: '#ffe066', p: '#ff7aa8' }[ch]}"/>`;
  }));

function hearts(x, y, amount) {
  for (let i = 0; i < amount; i++) {
    const h = document.createElement('span');
    h.className = 'heart';
    h.textContent = '♥';
    h.style.cssText = `left:${x}px; top:${y}px; font-size:${10 + Math.random() * 22}px;
      --x:${Math.random() * 300 - 150}px; --y:${Math.random() * 300 - 150}px`;
    document.body.append(h);
    setTimeout(() => h.remove(), 1400);
  }
}

// Bow and arrow
let startY = null, pull = 0, shot = false;
function draw(p) {
  pull = p;
  string.setAttribute('points', `15,60 80,${60 + p} 145,60`);
  arrow.setAttribute('transform', `translate(0 ${p})`);
}
function shoot() {
  if (shot) return;
  shot = true;
  string.setAttribute('points', '15,60 80,60 145,60');
  const target = $('envelope').getBoundingClientRect();
  const distance = arrow.getBoundingClientRect().top - target.bottom + 30;
  arrow.animate([{ transform: 'translateY(0)' }, { transform: `translateY(-${distance}px)` }],
    { duration: 450, fill: 'forwards', easing: 'ease-in' }).onfinish = () => {
    $('envelope').classList.add('hit');
    hearts(target.x + target.width / 2, target.y + target.height / 2, 30);
    setTimeout(() => { $('shoot').hidden = true; $('letter').hidden = false; }, 900);
  };
}
bow.addEventListener('pointerdown', e => {
  startY = e.clientY;
  bow.setPointerCapture(e.pointerId);
});
bow.addEventListener('pointermove', e => {
  if (startY !== null && !shot) draw(Math.max(0, Math.min(60, e.clientY - startY)));
});
bow.addEventListener('pointerup', () => {
  startY = null;
  pull > 20 ? shoot() : draw(0);
});
bow.addEventListener('pointercancel', () => { startY = null; draw(0); });
bow.addEventListener('keydown', e => { if (e.key === 'Enter') shoot(); });

// The "No" button runs away and "Yes" grows
const lines = ['Try again', 'Are you sure?', 'Just say yes', 'Nope!', 'Please?', 'Too slow!'];
let count = 0;
function runAway(e) {
  e.preventDefault();
  if (!no.classList.contains('running')) {
    document.body.append(no); // outside the window, so it can go anywhere
    no.classList.add('running');
  }
  no.textContent = lines[count++ % lines.length];
  no.style.left = Math.random() * (innerWidth - no.offsetWidth) + 'px';
  no.style.top = Math.random() * (innerHeight - no.offsetHeight) + 'px';
  yes.style.transform = `scale(${Math.min(1 + count * 0.08, 1.8)})`;
}
['pointerenter', 'pointerdown', 'click'].forEach(type => no.addEventListener(type, runAway));

yes.addEventListener('click', () => {
  $('question').textContent = 'Hehe, I knew it!';
  $('buttons').hidden = true;
  no.hidden = true;
  $('message').hidden = false;
  hearts(innerWidth / 2, innerHeight / 2, 80);
});
