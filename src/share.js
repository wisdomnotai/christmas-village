import { GIFTS } from './gifts.js';

const ICONS = {
  gift: '<path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C8 7 7 3 9.5 3S12 7 12 7zm0 0c4 0 5-4 2.5-4S12 7 12 7z"/>',
  chat: '<path d="M21 11.5a8.5 8.5 0 01-12.5 7.5L3 21l2-5.5A8.5 8.5 0 1121 11.5z"/>',
  share: '<path d="M12 16V3M7 8l5-5 5 5M5 13v8h14v-8"/>',
  link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
};

const svg = (path) =>
  `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600&family=Mountains+of+Christmas:wght@700&display=swap');
body > div:not([class]), body > a { font-family: Fredoka, system-ui, sans-serif !important; }
.xm { position: fixed; z-index: 20; left: 50%; transform: translateX(-50%); box-sizing: border-box;
  width: min(92vw, 380px); max-height: 80dvh; overflow: auto; padding: 24px;
  display: flex; flex-direction: column; gap: 12px; text-align: center; color: #fff;
  font-family: Fredoka, system-ui, sans-serif; border: 3px solid #ffd76a; border-radius: 28px;
  background: linear-gradient(160deg, rgba(31, 39, 92, 0.96), rgba(92, 24, 55, 0.96));
  box-shadow: 0 0 40px rgba(255, 190, 80, 0.35); animation: xm-in 0.5s ease-out; }
.xm > * { flex-shrink: 0; }
.xm-center { top: 50%; transform: translate(-50%, -50%); }
.xm-bottom { bottom: 16px; }
.xm h1, .xm h2, .xm p { margin: 0; overflow-wrap: anywhere; }
.xm h1, .xm h2 { font-family: 'Mountains of Christmas', cursive; color: #ffd76a; line-height: 1.1; }
.xm h1 { font-size: 40px; }
.xm h2 { font-size: 30px; }
.xm input { padding: 14px; font: 16px Fredoka, sans-serif; border: 0; border-radius: 14px; }
.xm-btn { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 50px;
  border: 0; border-radius: 999px; background: #e0394a; color: #fff; cursor: pointer;
  font: 600 16px Fredoka, system-ui, sans-serif; box-shadow: 0 4px 0 rgba(0, 0, 0, 0.3); }
.xm-btn:active { translate: 0 3px; box-shadow: 0 1px 0 rgba(0, 0, 0, 0.3); }
.xm-green { background: #1f9d55; }
.xm-plain { background: rgba(255, 255, 255, 0.14); }
.xm-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.xm-grid .xm-btn[aria-pressed="true"] { background: #e0394a; outline: 3px solid #ffd76a; }
.xm-float { position: fixed; z-index: 19; right: 16px; bottom: 100px; padding: 0 20px;
  animation: xm-pulse 1.6s infinite; }
.xm-tip { position: fixed; z-index: 10; top: 90px; left: 50%; transform: translateX(-50%);
  width: max-content; max-width: 88vw; padding: 12px 20px; border-radius: 999px;
  background: #ffd76a; color: #2a1438; text-align: center; pointer-events: none;
  font: 600 16px Fredoka, system-ui, sans-serif; animation: xm-pulse 1.6s infinite; }
@keyframes xm-in { from { opacity: 0; scale: 0.8; } }
@keyframes xm-pulse { 50% { scale: 1.06; } }
`;

export function createShare(onOpen) {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  const params = new URLSearchParams(window.location.search);
  const clean = (value, max = 30) => (value || '').trim().slice(0, max);
  const to = clean(params.get('to'));
  const from = clean(params.get('from'));
  const note = clean(params.get('note'), 120);
  const gift = Object.hasOwn(GIFTS, params.get('gift')) ? GIFTS[params.get('gift')] : null;

  function make(tag, text, className, parent) {
    const el = document.createElement(tag);
    el.textContent = text; // names and notes stay as plain text
    el.className = className;
    parent.appendChild(el);
    return el;
  }

  function button(icon, label, extra, parent, onClick) {
    const el = make('button', '', `xm-btn ${extra}`, parent);
    el.innerHTML = `${svg(icon)}<span></span>`;
    el.querySelector('span').textContent = label;
    el.onclick = () => onClick(el.querySelector('span'), el);
    return el;
  }

  let form = null;
  let card = null;
  let tip = null;

  function showForm() {
    card?.remove();
    if (form?.isConnected) return; // already open
    form = make('div', '', 'xm xm-center', document.body);

    make('h2', 'Spread the Christmas magic', '', form);
    const sender = make('input', '', '', form);
    sender.placeholder = 'Your name, Santa’s helper';
    const receiver = make('input', '', '', form);
    receiver.placeholder = 'Who deserves a surprise?';
    sender.maxLength = receiver.maxLength = 30;
    if (to && to !== 'friend') sender.value = to;

    make('p', 'Pop something under their tree', '', form);
    const grid = make('div', '', 'xm-grid', form);
    let chosen = 'card';
    Object.entries(GIFTS).forEach(([key, item]) => {
      const option = button(item.icon, item.label, 'xm-plain', grid, () => {
        chosen = key;
        [...grid.children].forEach((b) => b.setAttribute('aria-pressed', b === option));
      });
      option.setAttribute('aria-pressed', key === chosen);
    });

    const words = make('input', '', '', form);
    words.placeholder = 'Whisper something sweet (optional)';
    words.maxLength = 120;

    function getLink() {
      const url = new URL(window.location.origin + window.location.pathname);
      url.searchParams.set('from', clean(sender.value) || 'A friend');
      url.searchParams.set('to', clean(receiver.value) || 'friend');
      url.searchParams.set('gift', chosen);
      if (words.value.trim()) url.searchParams.set('note', clean(words.value, 120));
      return url.toString();
    }
    const getMessage = () =>
      `${clean(receiver.value) || 'Hey you'}, there’s a present waiting for you in my snowy village. Open it before Santa eats all the cake:`;

    button(ICONS.chat, 'Deliver on WhatsApp', 'xm-green', form, () => {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${getMessage()} ${getLink()}`)}`, '_blank');
    });
    if (navigator.share) {
      button(ICONS.share, 'Send by sleigh (more apps)', '', form, () =>
        navigator.share({ text: getMessage(), url: getLink() }).catch(() => {})
      );
    }
    button(ICONS.link, 'Copy my magic link', 'xm-plain', form, async (label) => {
      try {
        await navigator.clipboard.writeText(getLink());
        label.textContent = 'Copied! Now go surprise them';
      } catch {
        window.prompt('Copy this link:', getLink());
      }
    });
    button(ICONS.close, 'Back to the village', 'xm-plain', form, () => form.remove());
  }

  function showCard() {
    if (card || form?.isConnected) return; // only pop up once
    card = make('div', '', 'xm xm-bottom', document.body);
    make('h2', to ? `${to}, pass the joy on!` : 'Pass the joy on!', '', card);
    make('p', 'Someone out there needs a little snow and a lot of love today.', '', card);
    button(ICONS.gift, 'Surprise someone else', '', card, showForm);
    button(ICONS.close, 'Let me play a bit more', 'xm-plain', card, () => card.remove());
  }

  const intro = make('div', '', 'xm xm-center', document.body);
  make('h1', to ? `Psst, ${to}!` : 'Psst, you!', '', intro);
  make('p', from
    ? `${from} hid a Christmas surprise for you in a snowy village.`
    : 'A snowy village has been waiting up for you.', '', intro);
  button(ICONS.gift, 'Let me in!', '', intro, () => {
    intro.remove();
    onOpen();
    tip = make('div', 'Walk ahead and tap a present box to open it!', 'xm-tip', document.body);
    button(ICONS.share, 'Share the joy', 'xm-float', document.body, showForm);
    setTimeout(showCard, 8000);
  });

  let giftShown = false;

  return {
    showGift() {
      tip?.remove(); // they found the boxes
      if (!gift || giftShown) return false;
      giftShown = true;
      const box = make('div', '', 'xm xm-center', document.body);
      make('h2', `Ta-da! ${from || 'A friend'} got you: ${gift.label}`, '', box);
      if (note) make('p', note, '', box);
      button(ICONS.close, 'Aww, thank you', '', box, () => box.remove());
      return true;
    },
    showFinale: showCard,
  };
}