import { read, save } from '../core/storage.js';

export function initTheme() {
  const button = document.getElementById('theme-toggle');
  let theme = read('theme', 'dark') === 'light' ? 'light' : 'dark';

  function render() {
    const light = theme === 'light';
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = light ? '#f3f4f6' : '#111214';
    button.setAttribute('aria-label', light ? 'Ativar tema escuro' : 'Ativar tema claro');
    button.setAttribute('aria-pressed', String(light));
  }

  button.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    render();
    save('theme', theme);
  });
  render();
}
