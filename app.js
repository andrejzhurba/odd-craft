const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
const savedTheme = localStorage.getItem('theme');

if (savedTheme) root.dataset.theme = savedTheme;

themeButton.setAttribute('aria-pressed', String(root.dataset.theme === 'light'));

themeButton.addEventListener('click', () => {
  const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = nextTheme;
  localStorage.setItem('theme', nextTheme);
  themeButton.setAttribute('aria-pressed', String(nextTheme === 'light'));
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));

const diceGlyphs = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const dice = [...document.querySelectorAll('.die')];
const spinButton = document.querySelector('#spinButton');
const balanceElement = document.querySelector('#balance');
const winElement = document.querySelector('#win');
const messageElement = document.querySelector('.game-message');
let balance = 1000;
let spinning = false;
let gameSocket;

function connectGameServer() {
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  gameSocket = new WebSocket(`${protocol}//${location.host}/demo/ws`);
  gameSocket.addEventListener('close', () => { gameSocket = null; });
  gameSocket.addEventListener('error', () => gameSocket?.close());
}

if (location.protocol !== 'file:') connectGameServer();

function setDice(values) {
  dice.forEach((die, index) => {
    die.textContent = diceGlyphs[values[index] - 1];
    die.dataset.value = values[index];
    die.classList.toggle('accent', values[index] === 5);
  });
}

function randomDie() {
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  return (values[0] % 6) + 1;
}

spinButton.addEventListener('click', () => {
  if (spinning || balance < 20) return;
  spinning = true;
  balance -= 20;
  balanceElement.textContent = balance.toLocaleString('en-US');
  winElement.textContent = '0';
  messageElement.textContent = 'Rolling…';
  messageElement.classList.remove('win');
  spinButton.disabled = true;
  dice.forEach((die) => die.classList.add('spinning'));

  const shuffle = setInterval(() => setDice([randomDie(), randomDie(), randomDie()]), 90);

  const finishSpin = (result, payout) => {
    clearInterval(shuffle);
    setDice(result);
    dice.forEach((die) => die.classList.remove('spinning'));

    balance += payout;
    balanceElement.textContent = balance.toLocaleString('en-US');
    winElement.textContent = payout.toLocaleString('en-US');
    messageElement.textContent = payout ? `Win +${payout}` : 'No match — try again';
    messageElement.classList.toggle('win', payout > 0);
    spinButton.disabled = false;
    spinning = false;
  };

  if (gameSocket?.readyState === WebSocket.OPEN) {
    gameSocket.addEventListener('message', (event) => {
      const data = JSON.parse(event.data);
      setTimeout(() => finishSpin(data.dice, data.payout), 700);
    }, { once: true });
    gameSocket.send(JSON.stringify({ action: 'spin', bet: 20 }));
  } else {
    setTimeout(() => {
      const result = [randomDie(), randomDie(), randomDie()];
      const unique = new Set(result).size;
      finishSpin(result, unique === 1 ? result[0] * 100 : unique === 2 ? 25 : 0);
    }, 850);
  }
});
