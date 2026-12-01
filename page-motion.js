// Match the visible photograph on an index to the same work on its detail page.
(() => {
  const indexes = new Set(['', 'index.html', 'projects.html', 'services.html', 'cases.html']);

  function photograph(otherAddress) {
    if (!otherAddress) return;
    const here = new URL(location.href);
    const other = new URL(otherAddress);
    if (new URL('.', here).href !== new URL('.', other).href) return;

    const detail = document.querySelector('[data-motion-detail]');
    if (detail && indexes.has(other.pathname.split('/').pop())) return detail;

    for (const cover of document.querySelectorAll('[data-motion-cover]')) {
      const link = cover.closest('a[href]');
      if (link?.pathname !== other.pathname || link.dataset.active === 'false') continue;
      const bounds = cover.getBoundingClientRect();
      if (bounds.width && bounds.height && bounds.bottom > 0 && bounds.top < innerHeight) return cover;
    }
  }

  function mark(transition, address) {
    if (!transition) return;
    const photo = photograph(address);
    if (!photo) return;
    photo.style.viewTransitionName = 'work-photo';
    transition.finished.then(() => photo.style.removeProperty('view-transition-name'));
  }

  window.addEventListener('pageswap', event => mark(event.viewTransition, event.activation?.entry?.url));
  window.addEventListener('pagereveal', event => mark(event.viewTransition, window.navigation?.activation?.from?.url));
})();
