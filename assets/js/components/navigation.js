export function initNavigation() {
  const sidebar = document.getElementById('sidebar');
  const main = document.getElementById('conteudo');
  const backdrop = document.getElementById('menu-backdrop');
  const trigger = document.getElementById('open-menu');
  const mobile = matchMedia('(max-width: 800px)');
  const pages = {
    inicio: ['Visão geral', 'Sua moto, seus conteúdos e seus próximos passos.'],
    guia: ['Guia do veículo', 'Vídeos e guias organizados para conhecer melhor sua moto.'],
    garagem: ['Minha garagem', 'Os veículos e o histórico que você acompanha.'],
    projetos: ['Projetos', 'Organize as ideias e acompanhe cada etapa.'],
    comunidade: ['Comunidade', 'Compartilhe experiências e converse com outros motociclistas.'],
  };

  // O endereço seleciona qual painel fica visível, inclusive ao voltar no navegador.
  function showView() {
    const hash = location.hash.slice(1);
    const view = Object.hasOwn(pages, hash) ? hash : 'inicio';
    const [title, description] = pages[view];

    document.querySelectorAll('[data-view]').forEach((panel) => {
      panel.hidden = panel.id !== view;
    });
    sidebar.querySelectorAll('.nav-link[href]').forEach((link) => {
      if (link.getAttribute('href') === '#' + view) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
    document.getElementById('page-title').textContent = title;
    document.getElementById('current-page').textContent = '/ ' + title;
    document.getElementById('page-description').textContent = description;
    document.title = title + ' · Garagem Online';
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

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
  sidebar.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const wasOpen = sidebar.classList.contains('is-open');
      toggle(false);
      // Atualiza antes de mover o foco, pois o painel de destino pode estar oculto.
      location.hash = link.getAttribute('href');
      showView();
      if (wasOpen) {
        const target = document.querySelector(link.getAttribute('href'));
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  });
  window.addEventListener('hashchange', showView);
  // Mantém o título visível quando a página é aberta direto em #comunidade.
  window.addEventListener('load', showView, { once: true });
  showView();
  toggle(false);
}
