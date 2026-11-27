const models = [
  { title: 'Тёплый шпон', image: 'oak', material: 'Шпон дуба', note: 'Медовый оттенок и открытый рисунок волокон.', description: 'В этой концепции всё начинается с дерева. Для фасадов предлагаем шпон с крупным рисунком, для столешницы — спокойный однотонный композит. Вместе они дают тёплый фон для повседневных вещей.', surface: 'Матовый композит' },
  { title: 'Светлый минерал', image: 'stone', material: 'Известняк', note: 'Светлый тёпло-серый тон с мягкими переходами.', description: 'Отправная точка — оттенок светлого известняка. В палитре соседствуют молочная эмаль и камень с едва заметным рисунком. Отдельные элементы складываются в цельную светлую плоскость.', surface: 'Светлый кварцевый агломерат' },
  { title: 'Глубокий тон', image: 'graphite', material: 'Графит', note: 'Насыщенный серый тон подчёркивает геометрию фасадов.', description: 'Контрастная концепция для тех, кому нравятся выразительные объёмы. В предлагаемой палитре графитовая эмаль сочетается с более светлой рабочей поверхностью и мягким освещением.', surface: 'Мелкозернистый керамогранит' }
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
  paintImage(get('materialImg'), model.image, model.title);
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
    get('detailDesc').textContent = model.description;
    get('spec').innerHTML = '<div><dt>Палитра фасадов</dt><dd>' + model.material + '</dd></div><div><dt>Идея для столешницы</dt><dd>' + model.surface + '</dd></div>';
    dialog.showModal();
  };
});
dialog.querySelector('.close').onclick = () => dialog.close();
dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
get('useModel').onclick = () => {
  palette(openedModel);
  dialog.close();
  location.hash = 'project';
  get('layout').focus({preventScroll:true});
};
get('brief').onsubmit = e => {
  e.preventDefault();
  const brief = ['СЛОЙ / Задание на проект кухни', '', 'Планировка: ' + get('layout').value, 'Палитра фасадов: ' + get('palette').value, 'Пожелания: ' + (get('wishes').value.trim() || 'Обсудить с дизайнером')].join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', brief], {type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Слой — задание на проект кухни.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  document.querySelector('.feedback').textContent = 'Задание готово к скачиванию в формате TXT.';
};
