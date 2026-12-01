(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const players = new Set();

  function animate(element, frames, options) {
    if (reducedMotion.matches || typeof element.animate !== 'function') return;
    const player = element.animate(frames, options);
    players.add(player);
    player.finished.catch(() => {}).finally(() => players.delete(player));
    return player;
  }

  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) for (const player of players) player.finish();
  });

  for (const module of document.querySelectorAll('[data-comparison]')) {
    const range = module.querySelector('.compareRange');
    const controls = module.querySelector('.compareControls');
    const buttons = controls.querySelectorAll('[data-value]');
    function render() {
      module.style.setProperty('--value', range.value + '%');
      range.setAttribute('aria-valuetext', range.value + '% кадра до ремонта');
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(range.value === button.dataset.value));
      }
    }
    range.addEventListener('input', render);
    for (const button of buttons) {
      button.addEventListener('click', () => {
        range.value = button.dataset.value;
        render();
      });
    }
    module.classList.add('ready');
    range.hidden = false;
    controls.hidden = false;
    render();
  }

  const film = document.querySelector('.shopFilm');
  if (film) {
    const slides = Array.from(film.querySelectorAll('[data-photo]'));
    const controls = Array.from(film.querySelectorAll('[data-scene]'));
    const serviceLink = film.querySelector('.sceneService');
    const services = [
      ['welding.html', 'Сварка соединений'],
      ['restoration.html', 'Восстановление деталей'],
      ['finishing.html', 'Финишная обработка']
    ];
    let active = 0;
    let effect;
    let revision = 0;
    async function selectScene(index) {
      const currentRevision = ++revision;
      if (index === active) return;
      const incoming = slides[index];
      incoming.loading = 'eager';
      try { await incoming.decode(); } catch { return; }
      if (currentRevision !== revision) return;
      const outgoing = slides[active];
      effect?.cancel();
      for (const slide of slides) {
        slide.style.zIndex = '';
        slide.hidden = slide !== outgoing && slide !== incoming;
      }
      active = index;
      incoming.style.zIndex = '1';
      controls.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      serviceLink.href = services[index][0];
      serviceLink.textContent = services[index][1];
      effect = animate(incoming, [
        {clipPath:'polygon(0 0,0 0,0 100%,0 100%)', transform:'scale(1.055)'},
        {clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)', transform:'scale(1)'}
      ], {duration:520, easing:'cubic-bezier(.2,.8,.2,1)'});
      if (effect) await effect.finished.catch(() => {});
      if (active === index) {
        outgoing.hidden = true;
        incoming.style.zIndex = '';
      }
    }
    controls.forEach((button, i) => {
      button.hidden = false;
      button.addEventListener('click', () => selectScene(i));
    });
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        animate(entry.target, [
          {clipPath:'inset(0 0 7% 0)', transform:'translateY(12px)'},
          {clipPath:'inset(0)', transform:'translateY(0)'}
        ], {duration:530, easing:'cubic-bezier(.18,.75,.22,1)'});
      }
    }, {threshold:.13});
    document.querySelectorAll('.serviceCard, .band > figure, .readingSplit > figure, .works .case').forEach(element => observer.observe(element));
  }
})();
