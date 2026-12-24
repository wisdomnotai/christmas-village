const ICONS = {
  gift: '<path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C8 7 7 3 9.5 3S12 7 12 7zm0 0c4 0 5-4 2.5-4S12 7 12 7z"/>',
  chat: '<path d="M21 11.5a8.5 8.5 0 01-12.5 7.5L3 21l2-5.500A8.500 8.500 0 1121 11.500z"/>',
  share: '<path d="M12 16V3M7 8l5-5 5 5M5 13v8h14v-8"/>',
  link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3A4 4 0 0011 18.700l1-1"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
};

const svg = (name) =>
  `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;

const CSS = `
.xm { position: fixed; z-index: 20; left: 50%; transform: translateX(-50%); box-sizing: border-box;
  width: min(92vw, 380px); max-height: 85dvh; overflow: auto; padding: 24px;
  display: flex; flex-direction: column; gap: 12px; text-align: center; color: #fff;
  font-family: system-ui, sans-serif; background: rgba(10, 18, 48, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 24px; }
.xm-center { top: 50%; transform: translate(-50%, -50%); }
.xm-bottom { bottom: 16px; }
.xm h1, .xm h2, .xm p { margin: 0; }
.xm h1 { font: 30px Georgia, serif; }
.xm h2 { font: 22px Georgia, serif; }
.xm input { padding: 14px; font-size: 16px; border: 0; border-radius: 12px; }
.xm-btn { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 48px;
  border: 0; border-radius: 999px; background: #c8323c; color: #fff; font-size: 16px;
  font-weight: 600; cursor: pointer; }
.xm-green { background: #1f8f4e; }
.xm-plain { background: rgba(255, 255, 255, 0.12); }
`;

export function createShare(onOpen) {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  const params = new URLSearchParams(window.location.search);
  const clean = (value) => (value || '').trim().slice(0, 30);
  const to = clean(params.get('to'));
  const from = clean(params.get('from'));

  function make(tag, text, className, parent) {
    const el = document.createElement(tag);
    el.textContent = text; // names stay as plain text
    el.className = className;
    parent.appendChild(el);
    return el;
  }

  function button(icon, label, extra, parent, onClick) {
    const el = make('button', '', `xm-btn ${extra}`, parent);
    el.innerHTML = `${svg(icon)}<span></span>`;
    el.querySelector('span').textContent = label;
    el.onclick = () => onClick(el.querySelector('span'));
    return el;
  }

  const intro = make('div', '', 'xm xm-center', document.body);
  make('h1', to ? `Merry Christmas, ${to}!` : 'Merry Christmas!', '', intro);
  make('p', from ? `${from} sent you a little Christmas surprise.` : 'A little Christmas surprise for you.', '', intro);
  button('gift', 'Open your surprise', '', intro, () => {
    intro.remove();
    onOpen();
  });

  function showForm() {
    const box = make('div', '', 'xm xm-center', document.body);
    make('h2', 'Send your own surprise', '', box);
    const sender = make('input', '', '', box);
    sender.placeholder = 'Your name';
    const receiver = make('input', '', '', box);
    receiver.placeholder = 'Their name';
    sender.maxLength = receiver.maxLength = 30;

    const message = 'I made you a little Christmas surprise. Open it here:';
    function getLink() {
      const url = new URL(window.location.origin + window.location.pathname);
      url.searchParams.set('from', clean(sender.value) || 'A friend');
      url.searchParams.set('to', clean(receiver.value) || 'friend');
      return url.toString();
    }

    button('chat', 'Send on WhatsApp', 'xm-green', box, () => {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${message} ${getLink()}`)}`, '_blank');
    });
    if (navigator.share) {
      button('share', 'Share', '', box, () =>
        navigator.share({ text: message, url: getLink() }).catch(() => {})
      );
    }
    button('link', 'Copy link', 'xm-plain', box, async (label) => {
      try {
        await navigator.clipboard.writeText(getLink());
        label.textContent = 'Copied';
      } catch {
        window.prompt('Copy this link:', getLink());
      }
    });
    button('close', 'Close', 'xm-plain', box, () => box.remove());
  }

  return {
    showFinale() {
      const box = make('div', '', 'xm xm-bottom', document.body);
      make('h2', to ? `With love to ${to}` : 'With love at Christmas', '', box);
      button('gift', 'Send your own surprise', '', box, () => {
        box.style.display = 'none';
        showForm();
      });
      button('close', 'Keep exploring', 'xm-plain', box, () => (box.style.display = 'none'));

      // A small button that brings the card back
      const again = button('share', 'Share', '', document.body, () => (box.style.display = 'flex'));
      again.style.cssText = 'position:fixed;right:16px;bottom:100px;padding:0 18px;font-family:system-ui';
    },
  };
}