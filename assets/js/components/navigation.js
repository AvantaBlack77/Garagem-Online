export function initNavigation() {
  const sidebar = document.getElementById('sidebar');
  const main = document.getElementById('conteudo');
  const backdrop = document.getElementById('menu-backdrop');
  const trigger = document.getElementById('open-menu');
  const mobile = matchMedia('(max-width: 800px)');
  function toggle(open, restoreFocus = false) {
    sidebar.classList.toggle('is-open', open);
    sidebar.inert = mobile.matches && !open;
    main.inert = open;
    backdrop.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    if (open) document.getElementById('close-menu').focus();
    else if (restoreFocus) trigger.focus();
  }

  trigger.addEventListener('click', () => toggle(true));
  document.getElementById('close-menu').addEventListener('click', () => toggle(false, true));
  backdrop.addEventListener('click', () => toggle(false, true));
  mobile.addEventListener('change', () => toggle(false));
  sidebar.addEventListener('keydown', (event) => {
    if (!sidebar.classList.contains('is-open')) return;
    if (event.key === 'Escape') toggle(false, true);
    // Mantém o foco dentro do menu enquanto ele estiver aberto.
    if (event.key !== 'Tab') return;
    const nodes = [...sidebar.querySelectorAll('a,button:not(:disabled)')].filter(
      (node) => node.getClientRects().length,
    );
    const first = nodes[0],
      last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    }
    if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  toggle(false);
}
