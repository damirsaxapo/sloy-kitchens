const get = id => document.getElementById(id);
const pageName = document.body.dataset.page;
const query = new URLSearchParams(location.search);
const menu = document.querySelector('.mobileMenu');
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
document.addEventListener('click', event => {
  if (menu.open && !menu.contains(event.target)) menu.open = false;
});
if (pageName === 'index') {
  const oldSections = {
  "catalog": "projects.html",
  "materials": "materials.html",
  "project": "brief.html"
};
  const target = oldSections[location.hash.slice(1)];
  if (typeof target === 'string') location.replace(target);
}
const models = [
  { title: 'Тёплый шпон', image: 'narrow', layout: 'Прямая', decision: 'Посудомойка в конце ряда' },
  { title: 'Светлый минерал', image: 'corner', layout: 'Угловая', decision: 'Глубокий угол для кофе' },
  { title: 'Глубокий тон', image: 'graphite', layout: 'С островом', decision: 'Один остров, две стороны' }
];

if (pageName === 'materials') {
  const buttons = [...document.querySelectorAll('[data-tone]')];
  const panels = [...document.querySelectorAll('[data-panel]')];
  const linkedPalette = () => panels.find(panel => '#' + panel.id === location.hash);
  function chooseTone(index) {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.tone === index));
    for (const panel of panels) panel.hidden = panel.dataset.panel !== index;
  }
  buttons.forEach(button => button.onclick = event => {
    chooseTone(button.dataset.tone);
    const active = panels.find(panel => panel.dataset.panel === button.dataset.tone);
    if (linkedPalette()) history.replaceState(history.state, '', '#' + active.id);
    if (event.detail === 0 || reducedMotion.matches) return;
    const image = active.querySelector('figure');
    image.getAnimations().forEach(motion => motion.cancel());
    image.animate([{clipPath:'inset(0 5% 0 0)',opacity:.65},{clipPath:'inset(0)',opacity:1}],
      {duration:280,easing:'cubic-bezier(.23,1,.32,1)'});
  });
  document.querySelectorAll('.materialPin').forEach(pin => pin.addEventListener('click', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const panel = get(pin.hash.slice(1));
    chooseTone(panel.dataset.panel);
    panel.focus({preventScroll:true});
  }));
  window.addEventListener('hashchange', () => {
    const panel = linkedPalette();
    if (!panel || !panel.hidden) return;
    chooseTone(panel.dataset.panel);
    panel.focus({preventScroll:true});
    panel.scrollIntoView();
  });
  chooseTone(linkedPalette()?.dataset.panel ?? '0');
}

if (pageName === 'brief') {
  function selectConcept(index) {
    get('concept').value = index;
    get('layout').value = models[index].layout;
    get('palette').selectedIndex = Number(index);
  }
  if (['0','1','2'].includes(query.get('project'))) selectConcept(query.get('project'));
  if (['0','1','2'].includes(query.get('palette'))) get('palette').selectedIndex = Number(query.get('palette'));
  get('concept').onchange = event => {
    if (event.target.value !== '') selectConcept(event.target.value);
  };
  get('brief').onsubmit = e => {
    e.preventDefault();
    const concept = get('concept').value;
    const brief = [
      'СЛОЙ / Задание на проект кухни', '',
      'Проект за основу: ' + get('concept').selectedOptions[0].text,
      ...(concept === '' ? [] : ['Решение в проекте: ' + models[concept].decision]),
      'Планировка: ' + get('layout').value,
      'Палитра фасадов: ' + get('palette').value,
      'Длина помещения: ' + (get('length').value ? get('length').value + ' см' : 'Уточнить на замере'),
      'Ширина помещения: ' + (get('width').value ? get('width').value + ' см' : 'Уточнить на замере'),
      'Пожелания: ' + (get('wishes').value.trim() || 'Обсудить с дизайнером')
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', brief], {type:'text/plain;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Слой — задание на проект кухни.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    document.querySelector('.feedback').textContent = 'Задание готово к скачиванию в формате TXT.';
  };
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const projectIds = ['narrow-kitchen', 'corner-kitchen', 'island-kitchen'];
const viewLabels = ['Орех и травертин', 'Узкая кухня', 'Угловая кухня', 'Кухня-гостиная'];
if (pageName === 'index') {
  const stages = [...document.querySelectorAll('[data-shot]')];
  const picks = [...document.querySelectorAll('[data-scene]')];
  const names = ['Студия «Слой»', ...models.map(model => model.title)];
  let active = 0;
  let swipe;
  function showScene(next, animate) {
    active = (next + stages.length) % stages.length;
    stages.forEach((stage, i) => {
      stage.dataset.active = String(i === active);
      stage.setAttribute('aria-hidden', String(i !== active));
    });
    picks.forEach((button, i) => button.setAttribute('aria-pressed', String(i === active)));
    get('sceneNumber').textContent = String(active + 1).padStart(2, '0') + ' / 04';
    get('sceneTitle').textContent = names[active];
    get('sceneTitle').href = (active ? projectIds[active-1] : 'projects') + '.html';
    get('sceneSurface').textContent = viewLabels[active];
    if (animate && !reducedMotion.matches) {
      const current = stages[active].querySelector('img');
      current.getAnimations().forEach(motion => motion.cancel());
      current.animate([{transform:'scale(1.035)'},{transform:'scale(1)'}],
        {duration:650, easing:'cubic-bezier(.23,1,.32,1)'});
    }
  }
  picks.forEach((button, index) => button.onclick = event => showScene(index, event.detail > 0));
  get('prev').onclick = event => showScene(active-1, event.detail > 0);
  get('next').onclick = event => showScene(active+1, event.detail > 0);
  const cover = document.querySelector('.atelierCover');
  cover.addEventListener('touchstart', event => {
    if (event.touches.length === 1) swipe = {x:event.touches[0].clientX, y:event.touches[0].clientY};
  }, {passive:true});
  cover.addEventListener('touchcancel', () => { swipe = undefined; }, {passive:true});
  cover.addEventListener('touchend', event => {
    if (!swipe) return;
    const dx = event.changedTouches[0].clientX - swipe.x;
    const dy = event.changedTouches[0].clientY - swipe.y;
    swipe = undefined;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.7) showScene(active + (dx < 0 ? 1 : -1), true);
  }, {passive:true});
  showScene(0,false);
}

if (pageName === 'projects') {
  const links = [...document.querySelectorAll('[data-index-link]')];
  const stages = [...document.querySelectorAll('[data-index-image]')];
  const entries = [...document.querySelectorAll('[data-entry]')];
  let pending = false;
  function updateArchive() {
    pending = false;
    const readingLine = innerHeight * .42;
    let active = 0;
    for (const [index, section] of entries.entries()) {
      if (section.getBoundingClientRect().top <= readingLine) active = index;
    }
    for (const [index, link] of links.entries()) {
      if (index === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
      stages[index].dataset.active = String(index === active);
      stages[index].inert = index !== active;
    }
  }
  function queueArchive() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(updateArchive);
    }
  }
  addEventListener('scroll', queueArchive, {passive:true});
  addEventListener('resize', queueArchive);
  updateArchive();
}

const viewer = document.querySelector('.projectViewer');
if (viewer) {
  const tabs = [...viewer.querySelectorAll('[data-view-control]')];
  const layers = [...viewer.querySelectorAll('[data-view]')];
  function displayView(view) {
    tabs.forEach(tab => tab.setAttribute('aria-pressed',String(tab.dataset.viewControl === view)));
    layers.forEach(layer => {
      layer.dataset.active = String(layer.dataset.view === view);
      layer.setAttribute('aria-hidden',String(layer.dataset.view !== view));
    });
  }
  tabs.forEach(tab => tab.onclick = () => displayView(tab.dataset.viewControl));
  displayView('photo');
}

if (pageName === 'guide') {
  const checks = [...document.querySelectorAll('.measureChecklist input')];
  function updateCount() {
    get('checkCount').textContent = checks.filter(check => check.checked).length + ' из ' + checks.length;
  }
  checks.forEach(check => check.addEventListener('change', updateCount));
  updateCount();
}

if (pageName === 'brief') {
  function updateDraft() {
    const index = get('concept').value;
    const asset = index === '' ? 'measure' : models[index].image;
    const title = index === '' ? 'Свой проект' : models[index].title;
    const size = [get('length').value, get('width').value];
    get('draftImage').src = 'assets/'+asset+'.webp';
    get('draftImage').alt = title;
    get('draftTitle').textContent = title;
    get('draftSummary').textContent = get('layout').value + ' · ' + get('palette').value + (size.every(Boolean) ? ' · ' + size.join(' × ') + ' см' : '');
  }
  get('brief').addEventListener('input', updateDraft);
  get('brief').addEventListener('change', updateDraft);
  updateDraft();
}

if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver(records => records.forEach(record => {
    if (!record.isIntersecting) return;
    const element = record.target;
    seen.unobserve(element);
    if (reducedMotion.matches) return;
    element.animate([
      {clipPath:'inset(5% 0 0 0)',opacity:.78},
      {clipPath:'inset(0 0 0 0)',opacity:1}
    ], {duration:500,easing:'cubic-bezier(.23,1,.32,1)'});
  }), {threshold:.18});
  document.querySelectorAll('.homeCollection .pic, .readingSplit > figure, .libraryFeature figure').forEach(element=>seen.observe(element));
}
