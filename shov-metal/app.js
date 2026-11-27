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
  "works": "cases.html",
  "services": "services.html",
  "request": "request.html"
};
  const target = oldSections[location.hash.slice(1)];
  if (typeof target === 'string') location.replace(target);
}

if (pageName === 'cases') {
  const cases = [...document.querySelectorAll('[data-case]')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  filters.forEach(button => button.onclick = () => {
    filters.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    cases.forEach(card => { card.hidden = button.dataset.filter !== 'all' && button.dataset.filter !== card.dataset.case; });
  });
}

if (pageName === 'request') {
  const items = ['Мебельная рама', 'Металлическая петля', 'Металлическая пластина'];
  const selectedCase = query.get('case');
  const selectedService = query.get('service');
  if (['0','1','2'].includes(selectedCase)) {
    get('item').value = items[Number(selectedCase)];
    get('type').selectedIndex = Number(selectedCase);
  } else if (['0','1','2'].includes(selectedService)) {
    get('type').selectedIndex = Number(selectedService);
  }
  const feedback = document.querySelector('.feedback');
  const photos = [get('overview'), get('damage')];
  const extensions = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
  const previews = new Map();
  let revision = 0;
  let shareData;

  function invalidateRequest() {
    revision += 1;
    shareData = undefined;
    get('share').hidden = true;
    feedback.textContent = '';
  }
  get('form').addEventListener('input', invalidateRequest);
  function validateDescription() {
    for (const field of [get('item'), get('issue')]) {
      if (!field.value.trim()) field.value = '';
      if (!field.reportValidity()) return false;
    }
    return true;
  }
  function requestText() {
    return [
      'ШОВ / Заявка на оценку ремонта', '',
      'Изделие: ' + get('item').value.trim(),
      'Что должно снова работать: ' + get('issue').value.trim(),
      'Вид работ: ' + get('type').value
    ].join('\r\n');
  }
  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = name;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  get('saveText').onclick = () => {
    if (!validateDescription()) return;
    download(new Blob(['\uFEFF', requestText()], { type: 'text/plain;charset=utf-8' }), 'Шов — описание ремонта.txt');
    feedback.textContent = 'Описание готово к скачиванию.';
  };
  async function preparePreview(input) {
    const file = input.files[0];
    const image = get(input.id + 'Preview');
    const name = get(input.id + 'Name');
    const previous = previews.get(input);
    if (previous) URL.revokeObjectURL(previous);
    previews.delete(input);
    image.hidden = true;
    image.removeAttribute('src');
    input.setCustomValidity('');
    name.textContent = 'Добавить фото';
    if (!file) return;
    let error = '';
    if (!extensions[file.type]) error = 'Выберите снимок JPG, PNG или WebP.';
    else if (file.size > 20 * 1024 * 1024) error = 'Выберите фото размером до 20 МБ.';
    if (!error) {
      const url = URL.createObjectURL(file);
      previews.set(input, url);
      input.setCustomValidity('Подождите, пока откроется фото.');
      image.src = url;
      try {
        await image.decode();
      } catch {
        error = 'Не удалось открыть снимок. Выберите другое фото.';
      }
      if (input.files[0] !== file) return;
      image.hidden = Boolean(error);
    }
    input.setCustomValidity(error);
    name.textContent = error || file.name + ' · заменить';
  }
  photos.forEach(input => input.addEventListener('change', () => preparePreview(input)));
  get('form').onsubmit = async event => {
    event.preventDefault();
    if (!validateDescription()) return;
    const files = photos.map(input => input.files[0]);
    const text = requestText();
    const currentRevision = revision;
    const archive = new JSZip();
    archive.file('Заявка.txt', '\uFEFF' + text);
    archive.file('Изделие целиком.' + extensions[files[0].type], files[0]);
    archive.file('Место поломки.' + extensions[files[1].type], files[1]);
    get('savePhotos').disabled = true;
    feedback.textContent = 'Собираем описание и снимки…';
    try {
      const blob = await archive.generateAsync({ type: 'blob' });
      if (currentRevision !== revision) return;
      download(blob, 'Шов — заявка с фото.zip');
      feedback.textContent = 'Архив готов. Внутри описание и два снимка. Его можно отправить мастеру.';
      const data = { files, text, title: 'Заявка на оценку ремонта' };
      if (navigator.canShare?.(data)) {
        shareData = data;
        get('share').hidden = false;
      }
    } catch {
      feedback.textContent = 'Не удалось собрать архив. Попробуйте ещё раз или сохраните описание.';
    } finally {
      get('savePhotos').disabled = false;
    }
  };
  get('share').onclick = async () => {
    if (!shareData) return;
    try {
      await navigator.share(shareData);
    } catch (error) {
      if (error.name !== 'AbortError') feedback.textContent = 'Передайте мастеру скачанный архив с заявкой.';
    }
  };
}
