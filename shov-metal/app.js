const get = id => document.getElementById(id);
const jobs = [
  { title: 'Соединение стали', image: 'weld', text: 'Пример задачи — восстановить соединение двух стальных элементов. Для оценки мастер уточняет толщину металла, доступ к шву и нагрузку на готовое изделие.' },
  { title: 'Ремонт детали', image: 'restore', text: 'Пример задачи — вернуть деформированной детали исходную геометрию. Полезно показать её на изделии, отметить проблемное место и приложить размеры посадочных отверстий.' },
  { title: 'Чистовая поверхность', image: 'finish', text: 'Пример задачи — выровнять следы соединения и подготовить поверхность к отделке. Мастер согласует степень обработки с учётом будущего покрытия и внешнего вида детали.' }
];
const panels = [...document.querySelectorAll('.serviceRows details')];
document.querySelectorAll('[data-open]').forEach(link => link.onclick = () => {
  const index = Number(link.dataset.open);
  panels.forEach((panel, i) => { panel.open = i === index; });
});
function selectJob(index) {
  get('type').selectedIndex = index;
  location.hash = 'request';
  get('item').focus({preventScroll:true});
}
document.querySelectorAll('[data-service]').forEach(button => button.onclick = () => selectJob(Number(button.dataset.service)));
const cases = [...document.querySelectorAll('[data-case]')];
const filters = [...document.querySelectorAll('[data-filter]')];
filters.forEach(button => button.onclick = () => {
  filters.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
  cases.forEach(card => { card.hidden = button.dataset.filter !== 'all' && button.dataset.filter !== card.dataset.case; });
});
const dialog = get('caseDialog');
let current = 0;
cases.forEach((card, index) => card.onclick = () => {
  current = index;
  const job = jobs[index];
  get('modalName').textContent = job.title;
  get('modalImg').src = 'assets/' + job.image + '.webp';
  get('modalImg').alt = job.title;
  get('modalText').textContent = job.text;
  dialog.showModal();
});
dialog.querySelector('.close').onclick = () => dialog.close();
dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
get('choose').onclick = () => {
  dialog.close();
  selectJob(current);
};
get('form').onsubmit = e => {
  e.preventDefault();
  for (const field of [get('item'),get('issue')]) {
    if (!field.value.trim()) {
      field.value = '';
      field.reportValidity();
      return;
    }
  }
  const lines = ['ШОВ / Карточка ремонта', '', 'Вид работ: ' + get('type').value, 'Изделие: ' + get('item').value.trim(), 'Повреждение: ' + get('issue').value.trim(), '', 'Для оценки приложите общий вид изделия и крупный план повреждения.'];
  const url = URL.createObjectURL(new Blob(['\uFEFF', lines.join('\r\n')], {type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a');
  link.download = 'Шов — карточка ремонта.txt';
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  document.querySelector('.feedback').textContent = 'Карточка готова к скачиванию в формате TXT.';
};
