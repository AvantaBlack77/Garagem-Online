// Pequenas funções reutilizáveis. Os componentes usam HTML e eventos nativos.
const iconsUrl = new URL('../../images/icons.svg', import.meta.url).href;

export function renderIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((node) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', iconsUrl + '#i-' + node.dataset.icon);
    svg.append(use);
    node.replaceChildren(svg);
  });
}

export function template(id) {
  return document.getElementById(id).content.firstElementChild.cloneNode(true);
}

export function fill(root, values) {
  Object.entries(values).forEach(([name, value]) => {
    const field = root.querySelector('[data-field="' + name + '"]');
    if (field) field.textContent = value;
  });
}

let timer;

export function notify(message) {
  const notice = document.getElementById('notification');
  notice.textContent = message;
  notice.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => {
    notice.hidden = true;
  }, 4000);
}

export function initDialogs() {
  document.querySelectorAll('[data-close]').forEach((button) => {
    button.addEventListener('click', () => button.closest('dialog').close());
  });
  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
      const box = dialog.getBoundingClientRect();
      if (
        event.target === dialog &&
        (event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom)
      )
        dialog.close();
    });
  });
}

export function initTabs(container, onChange) {
  const buttons = [...container.querySelectorAll('[role="tab"]')];
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      buttons.forEach((tab) => {
        tab.setAttribute('aria-selected', String(tab === button));
        tab.tabIndex = tab === button ? 0 : -1;
      });
      onChange(button.dataset.tab, button.id);
    });
    button.addEventListener('keydown', (event) => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % buttons.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + buttons.length) % buttons.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = buttons.length - 1;
      if (next !== undefined) {
        event.preventDefault();
        buttons[next].click();
        buttons[next].focus();
      }
    });
  });
}
