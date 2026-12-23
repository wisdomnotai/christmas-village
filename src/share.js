export function createShare(onOpen) {
  const params = new URLSearchParams(window.location.search);
  const clean = (value) => (value || '').trim().slice(0, 30);
  const to = clean(params.get('to'));
  const from = clean(params.get('from'));

  function make(tag, text, style, parent) {
    const el = document.createElement(tag);
    el.textContent = text; // textContent keeps names from running as code
    el.style.cssText = style;
    parent.appendChild(el);
    return el;
  }

  const panel = 'position:fixed;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:10px;padding:20px;color:white;font-family:sans-serif;text-align:center;background:rgba(8,14,40,0.85)';
  const button = 'padding:12px 24px;border:0;border-radius:30px;background:#c8323c;color:white;font-size:16px;cursor:pointer;text-decoration:none';
  const input = 'padding:12px;border-radius:10px;border:0;font-size:16px;width:220px';

  // Opening screen
  const intro = make('div', '', panel + ';top:0;bottom:0;justify-content:center', document.body);
  make('h1', to ? `Merry Christmas, ${to}! 🎄` : 'Merry Christmas! 🎄', 'margin:0', intro);
  make('p', from ? `${from} sent you a little Christmas surprise!` : 'A little Christmas surprise for you!', 'margin:0', intro);
  make('button', '🎁 Open', button, intro).onclick = () => {
    intro.remove();
    onOpen();
  };

  function showForm(box) {
    box.replaceChildren();
    const sender = make('input', '', input, box);
    sender.placeholder = 'Your name';
    sender.maxLength = 30;
    const receiver = make('input', '', input, box);
    receiver.placeholder = "Friend's name";
    receiver.maxLength = 30;

    function getLink() {
      const url = new URL(window.location.origin + window.location.pathname);
      url.searchParams.set('from', clean(sender.value) || 'A friend');
      url.searchParams.set('to', clean(receiver.value) || 'friend');
      return url.toString();
    }
    const message = 'I made you a little Christmas surprise. Open it here:';

    const whatsapp = make('a', 'Send on WhatsApp', button + ';background:#1f9d55', box);
    whatsapp.target = '_blank';
    whatsapp.href = '#';
    whatsapp.onclick = () => {
      whatsapp.href = `https://wa.me/?text=${encodeURIComponent(`${message} ${getLink()}`)}`;
    };

    if (navigator.share) {
      make('button', 'Share', button, box).onclick = () =>
        navigator.share({ text: message, url: getLink() }).catch(() => {});
    }

    const copy = make('button', 'Copy link', button, box);
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(getLink());
        copy.textContent = 'Copied ✓';
      } catch {
        window.prompt('Copy this link:', getLink());
      }
    };
  }

  return {
    showFinale() {
      const box = make('div', '', panel + ';bottom:0', document.body);
      make('h2', to ? `With love to ${to} ❤️` : 'With love at Christmas ❤️', 'margin:0', box);
      make('button', 'Send your own surprise', button, box).onclick = () => showForm(box);
    },
  };
}