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

if (pageName === 'index') {
  function paintImage(image, file, alt) {
    image.src = 'assets/' + file + '.webp';
    image.alt = alt;
    image.classList.remove('changed');
    void image.offsetWidth;
    image.classList.add('changed');
  }
  const scenes = [{ image: 'hero', title: 'Интерьеры студии' }, ...models];
  let scene = 0;
  function slide(direction) {
    scene = (scene + direction + scenes.length) % scenes.length;
    paintImage(get('scene'), scenes[scene].image, scenes[scene].title);
    get('sceneTitle').textContent = scenes[scene].title;
  }
  get('prev').onclick = () => slide(-1);
  get('next').onclick = () => slide(1);
}

if (pageName === 'materials') {
  const buttons = [...document.querySelectorAll('[data-tone]')];
  const panels = [...document.querySelectorAll('[data-panel]')];
  function chooseTone(index) {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.tone === index));
    for (const panel of panels) panel.hidden = panel.dataset.panel !== index;
  }
  buttons.forEach(button => button.onclick = () => chooseTone(button.dataset.tone));
  chooseTone('0');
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
