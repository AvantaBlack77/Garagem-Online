import { models } from '../data/models.js';
import { read, save } from '../core/storage.js';
import { template, fill, renderIcons, initTabs, notify } from '../core/ui.js';

export function initGuide() {
  const select = document.getElementById('model-select');
  const content = document.getElementById('guide-content');
  let model = models.find((item) => item.id === read('model', 'titan')) || models[0];
  let tab = 'maintenance';
  select.replaceChildren(
    ...models.map((item) => new Option(item.brand + ' ' + item.name + ' · ' + item.year, item.id)),
  );

  function render() {
    select.value = model.id;
    const sections = {
      maintenance: [
        ['drop', 'Óleo do motor', 'Confira o produto e o procedimento de verificação no manual.'],
        [
          'calendar',
          'Revisões',
          'Registre data e quilometragem dos serviços da ' + model.name + '.',
        ],
        ['tool', 'Pontos de atenção', model.focus],
        [
          'alert',
          'Ruídos ou vazamentos',
          'Procure uma avaliação profissional ao perceber alterações.',
        ],
      ],
      specs: [
        ['bike', model.name, model.description],
        ['check', 'Marca e ano', model.brand + ' · ' + model.year],
        ['book', 'Especificações', 'Consulte capacidades e medidas no manual desta versão.'],
      ],
      care: [
        ['check', 'Antes de sair', 'Observe pneus, iluminação e sinais de vazamento.'],
        ['tool', 'Verificação do modelo', model.focus],
        ['calendar', 'Organização', 'Guarde os comprovantes e anote a quilometragem dos serviços.'],
      ],
    };
    content.replaceChildren(
      ...sections[tab].map(([icon, title, text]) => {
        const item = template('guide-item-template');
        fill(item, { title, text });
        item.querySelector('[data-icon]').dataset.icon = icon;
        renderIcons(item);
        return item;
      }),
    );
  }

  function selectModel(id) {
    model = models.find((item) => item.id === id) || models[0];
    if (!save('model', model.id))
      notify('Seleção aplicada apenas nesta visita. Armazenamento indisponível.');
    render();
  }

  select.addEventListener('change', () => selectModel(select.value));
  initTabs(document.getElementById('guide-tabs'), (name, label) => {
    tab = name;
    content.setAttribute('aria-labelledby', label);
    render();
  });
  render();
  return selectModel;
}
