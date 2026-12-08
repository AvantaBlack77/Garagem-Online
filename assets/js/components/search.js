import { models } from '../data/models.js';
import { formatModelLabel } from '../core/models.js';

export function initSearch(onSelect) {
  const root = document.getElementById('moto-search-area');
  const input = document.getElementById('moto-search');
  const results = document.getElementById('search-results');
  const list = document.getElementById('results-list');
  const status = document.getElementById('search-status');
  const normalize = (value) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  const matches = () =>
    models.filter((model) =>
      normalize(model.brand + ' ' + model.name + ' ' + model.year).includes(normalize(input.value)),
    );
  const close = () => {
    results.hidden = true;
  };

  function choose(model) {
    onSelect(model.id);
    input.value = '';
    input.focus();
    close();
  }

  function render() {
    const found = matches();
    status.textContent = found.length
      ? found.length + (found.length === 1 ? ' modelo encontrado' : ' modelos encontrados')
      : 'Nenhum modelo encontrado. Tente Honda, Yamaha ou CG.';
    list.replaceChildren(
      ...found.map((model) => {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = formatModelLabel(model);
        button.addEventListener('click', () => choose(model));
        item.append(button);
        return item;
      }),
    );
    results.hidden = false;
  }

  input.addEventListener('input', render);
  input.addEventListener('focus', render);
  root.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    const found = matches();
    if (found.length === 1) choose(found[0]);
    else {
      render();
      list.querySelector('button')?.focus();
    }
  });
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      input.focus();
      close();
    }
    if (event.key === 'ArrowDown' && event.target === input) {
      event.preventDefault();
      render();
      list.querySelector('button')?.focus();
    }
  });
  root.addEventListener('focusout', (event) => {
    if (!root.contains(event.relatedTarget)) close();
  });
  document.addEventListener('click', (event) => {
    if (!root.contains(event.target)) close();
  });
}
