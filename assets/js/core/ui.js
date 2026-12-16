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

// Cópia do modelo HTML para um novo cartão.
export function template(id) {
  return document.getElementById(id).content.firstElementChild.cloneNode(true);
}

// Preenchimento dos campos sem interpretar HTML.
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
