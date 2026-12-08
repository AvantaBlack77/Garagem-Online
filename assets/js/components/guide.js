import { models } from '../data/models.js';
import { formatModelLabel } from '../core/models.js';
import { read, save } from '../core/storage.js';
import { template, fill, renderIcons, notify } from '../core/ui.js';

export function initGuide() {
  const content = document.getElementById('guide-content');
  let model = models.find((item) => item.id === read('model', 'titan')) || models[0];
  document.getElementById('model-count').textContent =
    models.length + (models.length === 1 ? ' modelo' : ' modelos');

  function render() {
    const summary = [
      ['bike', formatModelLabel(model), model.description],
      ['tool', 'Ponto de atenção', model.focus],
    ];
    content.replaceChildren(
      ...summary.map(([icon, title, text]) => {
        const item = template('guide-item-template');
        fill(item, { title, text });
        item.querySelector('[data-icon]').dataset.icon = icon;
        renderIcons(item);
        return item;
      }),
    );
  }

  render();
  return (id) => {
    model = models.find((item) => item.id === id) || models[0];
    if (!save('model', model.id))
      notify('Seleção aplicada apenas nesta visita. Armazenamento indisponível.');
    render();
  };
}
