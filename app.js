const models = [
  {
    title: 'Тёплый шпон', image: 'narrow', materialImage: 'oak', category: 'Узкая кухня', layout: 'Прямая', plan: 'narrow',
    decision: 'Посудомойка в конце ряда',
    description: 'У окна ставим компактную посудомойку рядом с мойкой. Можно загрузить тарелки прямо из раковины. Открытая дверца занимает дальнюю часть кухни, а вход остаётся свободным.',
    material: 'Шпон дуба', note: 'Медовый оттенок и открытый рисунок волокон.', surface: 'Матовый композит'
  },
  {
    title: 'Светлый минерал', image: 'corner', materialImage: 'stone', category: 'Угловая кухня', layout: 'Угловая', plan: 'corner',
    decision: 'Глубокий угол для кофе',
    description: 'На стыке двух столешниц отводим место для кофемашины и чашек. Бытовая техника занимает глубокий угол, а прямой участок рядом с мойкой остаётся для нарезки и подготовки продуктов.',
    material: 'Известняк', note: 'Светлый тёпло-серый тон с мягкими переходами.', surface: 'Светлый кварцевый агломерат'
  },
  {
    title: 'Глубокий тон', image: 'graphite', materialImage: 'graphite', category: 'Кухня-гостиная', layout: 'С островом', plan: 'island',
    decision: 'Один остров, две стороны',
    description: 'Со стороны кухни под столешницей помещаются ящики для посуды. Со стороны гостиной край столешницы выступает над основанием. За ним можно сидеть и разговаривать с тем, кто готовит.',
    material: 'Графит', note: 'Насыщенный серый тон подчёркивает геометрию фасадов.', surface: 'Мелкозернистый керамогранит'
  }
];
const get = id => document.getElementById(id);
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
const swatches = [...document.querySelectorAll('[data-swatch]')];
function palette(index) {
  const model = models[index];
  swatches.forEach((swatch, i) => swatch.setAttribute('aria-pressed', String(i === index)));
  paintImage(get('materialImg'), model.materialImage, model.material);
  get('materialName').textContent = model.material;
  get('materialDesc').textContent = model.note;
  get('palette').selectedIndex = index;
}
swatches.forEach((swatch, index) => swatch.onclick = () => palette(index));
get('palette').onchange = e => palette(e.target.selectedIndex);
const dialog = get('details');
dialog.setAttribute('aria-labelledby', 'detailTitle');
let openedModel = 0;
document.querySelectorAll('[data-model]').forEach((button, index) => {
  button.onclick = () => {
    openedModel = index;
    const model = models[index];
    paintImage(get('detailImg'), model.image, model.title);
    get('detailTitle').textContent = model.title;
    get('detailCategory').textContent = model.category;
    get('decision').textContent = model.decision;
    get('detailPlan').src = 'assets/plan-' + model.plan + '.svg';
    get('detailPlan').alt = model.category + ', план сверху. ' + model.decision + '.';
    get('detailDesc').textContent = model.description;
    get('spec').innerHTML = '<div><dt>Палитра фасадов</dt><dd>' + model.material + '</dd></div><div><dt>Идея для столешницы</dt><dd>' + model.surface + '</dd></div>';
    dialog.showModal();
    dialog.scrollTop = 0;
  };
});
dialog.querySelector('.close').onclick = () => dialog.close();
dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
function selectConcept(index) {
  get('concept').value = String(index);
  get('layout').value = models[index].layout;
  palette(index);
}
get('concept').onchange = event => {
  if (event.target.value !== '') selectConcept(Number(event.target.value));
};
get('useModel').onclick = () => {
  selectConcept(openedModel);
  dialog.close();
  location.hash = 'project';
  get('length').focus({preventScroll:true});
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
