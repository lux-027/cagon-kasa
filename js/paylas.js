(function(){
  const html = `
  <div class="share-menu" id="shrMenu">
    <a id="shrWa" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.5.5c-.1.2-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.3 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.4 0 .1 0 .7-.2 1.3z"/></svg>WhatsApp</a>
    <a id="shrX" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.3L1 2h6.5l4.4 5.9L18.9 2zm-1.1 18h1.7L7.1 3.9H5.3L17.8 20z"/></svg>X / Twitter</a>
    <a id="shrCopy"><svg viewBox="0 0 24 24"><path d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z"/></svg>Linki Kopyala</a>
  </div>
  <div class="toast" id="shrToast">Link kopyalandı ✓</div>`;
  document.body.insertAdjacentHTML('beforeend', html);
  const url = location.href, title = 'CAGON Kasa — Güvenliğin Yeni Adı', text = 'Yerli üretim premium çelik kasalar.';
  const menu = document.getElementById('shrMenu'), toast = document.getElementById('shrToast');
  document.getElementById('shrWa').href = 'https://wa.me/?text=' + encodeURIComponent(title + ' ' + url);
  document.getElementById('shrX').href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(title) + '&url=' + encodeURIComponent(url);
  window.shareNow = async () => {
    if (navigator.share) { try { await navigator.share({title, text, url}); } catch(e){} }
    else menu.classList.toggle('open');
  };
  document.getElementById('shrCopy').addEventListener('click', async e => {
    e.preventDefault();
    try { await navigator.clipboard.writeText(url); } catch(e){}
    menu.classList.remove('open'); toast.classList.add('on'); setTimeout(()=>toast.classList.remove('on'),1800);
  });
  document.addEventListener('click', e => { if(!menu.contains(e.target) && e.target.id !== 'navShare') menu.classList.remove('open'); });
})();
