import { models } from '../data/models.js';
import { read, save } from '../core/storage.js';
import { notify } from '../core/ui.js';

export function initGarage() {
  const form = document.getElementById('garage-form');
  const dialog = document.getElementById('garage-dialog');
  const select = form.elements.model;
  const stored = read('garage', {}) || {};
  let garage = {
    model: models.find((model) => model.id === stored.model)?.id || models[0].id,
    nickname: typeof stored.nickname === 'string' ? stored.nickname.slice(0, 30) : 'Minha moto',
    mileage:
      Number.isInteger(stored.mileage) && stored.mileage >= 0 && stored.mileage <= 999999
        ? stored.mileage
        : 0,
  };
  select.replaceChildren(
    ...models.map(
      (model) => new Option(model.brand + ' ' + model.name + ' · ' + model.year, model.id),
    ),
  );

  function render() {
    const model = models.find((item) => item.id === garage.model);
    document.getElementById('garage-model').textContent = model.brand + ' ' + model.name;
    document.getElementById('garage-nickname').textContent = garage.nickname;
    document.getElementById('garage-year').textContent = model.year;
    document.getElementById('garage-mileage').textContent =
      garage.mileage.toLocaleString('pt-BR') + ' km';
  }

  document.getElementById('edit-garage').addEventListener('click', () => {
    select.value = garage.model;
    form.elements.nickname.value = garage.nickname;
    form.elements.mileage.value = garage.mileage;
    dialog.showModal();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    garage = {
      model: select.value,
      nickname: form.elements.nickname.value.trim() || 'Minha moto',
      mileage: Number(form.elements.mileage.value),
    };
    render();
    dialog.close();
    notify(
      save('garage', garage)
        ? 'Garagem salva neste navegador.'
        : 'Alteração aplicada nesta visita. Armazenamento indisponível.',
    );
  });
  render();
}
