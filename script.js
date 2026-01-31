// Comportement du site — accessibilité et animations
const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const hearts = document.getElementById('hearts');
const hacker = document.getElementById('hacker');
const terminal = document.getElementById('terminal');
const closeHack = document.getElementById('closeHack');

let yesScale = 1;
let heartInterval = null;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Création d'un coeur flottant
function spawnHeart(opts = {}){
  if(prefersReducedMotion) return; // skip if user prefers reduced motion
  const h = document.createElement('div');
  h.className = 'heart confetti';
  h.textContent = opts.text || '❤';
  h.style.left = (opts.left ?? (Math.random() * 100)) + 'vw';
  const size = 14 + Math.random() * 26;
  h.style.fontSize = size + 'px';
  const duration = 3 + Math.random() * 3;
  h.style.animationDuration = duration + 's';
  hearts.appendChild(h);
  setTimeout(() => h.remove(), (duration*1000)+500);
}

// Confetti burst on yes
function burstConfetti(){
  if(prefersReducedMotion) return;
  for(let i=0;i<12;i++){ spawnHeart({ left: 40 + Math.random()*20, text: '💘' }); }
}

// Lancer des coeurs régulièrement
if(!prefersReducedMotion){ heartInterval = setInterval(() => spawnHeart(), 600); }

// Oui: scale and burst
yesBtn.addEventListener('click', () => {
  yesScale += 0.2;
  yesBtn.style.transform = `scale(${yesScale})`;
  yesBtn.textContent = 'OUI 💖';
  spawnHeart(); spawnHeart();
  burstConfetti();
  yesBtn.focus();
});

// Gestion clavier: Enter/Space activent les boutons
function activateOnKey(e){
  if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); e.target.click(); }
}
[yesBtn, noBtn].forEach(b => b.addEventListener('keydown', activateOnKey));

// Bouton Non: s'enfuit au survol (jeu), mais respect accessibility
function moveNoBtn(){
  const parentRect = noBtn.parentElement.getBoundingClientRect();
  const maxX = parentRect.width - noBtn.offsetWidth;
  const x = Math.max(0, Math.random() * maxX);
  noBtn.style.transform = `translateX(${x - (parentRect.width/2 - noBtn.offsetWidth/2)}px)`;
}

if(!prefersReducedMotion){
  noBtn.addEventListener('mouseenter', moveNoBtn);
}

// Typing effect for hacker overlay
const hackerLines = [
  'Connexion au système... OK',
  'Analyse des émotions... 100% ❤️',
  'Tentative de refus détectée...',
  "Déploiement du protocole Cupidon.exe",
  "Injection de cœurs dans la mémoire 💘",
  'Erreur: impossible de dire non 😏'
];

function typeLines(lines, i = 0){
  if(i >= lines.length){
    // fin — réactiver le bouton Non
    noBtn.disabled = false;
    return;
  }
  const line = document.createElement('div');
  line.className = 'terminal-line';
  terminal.appendChild(line);
  let j = 0;
  const speed = prefersReducedMotion ? 0 : 35;
  const interval = setInterval(() => {
    if(j < lines[i].length){
      line.textContent += lines[i][j++];
    } else {
      clearInterval(interval);
      terminal.appendChild(document.createElement('br'));
      setTimeout(() => typeLines(lines, i + 1), 250);
    }
  }, speed);
}

// Ouvrir et fermer le hacker overlay
noBtn.addEventListener('click', () => {
  terminal.innerHTML = '';
  hacker.style.display = 'block';
  closeHack.style.display = 'block';
  hacker.setAttribute('aria-hidden', 'false');
  noBtn.disabled = true; // empêcher spam
  // focus management: trap focus into dialog
  prevFocused = document.activeElement;
  closeHack.focus();
  typeLines(hackerLines);
});

closeHack.addEventListener('click', closeHacker);
function closeHacker(){
  hacker.style.display = 'none';
  closeHack.style.display = 'none';
  hacker.setAttribute('aria-hidden', 'true');
  noBtn.disabled = false;
  if(prevFocused) prevFocused.focus();
}

// fermer avec Escape
document.addEventListener('keydown', (e) => {
  if(e.key === 'Escape' && hacker.style.display === 'block'){
    closeHacker();
  }
});

// Small enhancement: allow keyboard tab inside dialog (basic trap)
let prevFocused = null;
closeHack.addEventListener('keydown', (e)=>{
  if(e.key === 'Tab'){
    // keep focus on the close button (simple trap)
    e.preventDefault();
    closeHack.focus();
  }
});
