import { posts } from '../data/posts.js';
import { communities } from '../data/communities.js';
import { template, fill, notify, renderIcons } from '../core/ui.js';

function formatDate(value) {
  return value ? new Date(value).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }) : 'Data não informada';
}

// Os dados viram um cartão HTML. Os textos são preenchidos com textContent.
function createPostCard(post, interactive = false, onUpdate = () => {}) {
  const card = template('post-template');
  const comments = card.querySelector('.post-comments');
  const commentForm = card.querySelector('.comment-form');
  const commentList = card.querySelector('.comment-list');
  fill(card, {
    author: post.author || 'Usuario',
    title: post.title,
    preview: post.description ?? post.preview,
    initials: post.initials || 'US',
    tag: post.tag || 'Relato',
    community: post.community || 'Honda CG 160',
    date: formatDate(post.createdAt),
  });
  if (post.createdAt) card.querySelector('time').dateTime = post.createdAt;
  renderIcons(card);

  function refreshInteractions() {
    fill(card, {
      likes: post.likes ?? 0,
      useful: post.useful ?? 0,
      commentCount: post.comments?.length ?? 0,
    });
    commentList.replaceChildren(...(post.comments || []).map((comment) => {
      const item = template('comment-template');
      fill(item, { author: comment.author, text: comment.text, date: formatDate(comment.createdAt) });
      return item;
    }));
  }
  refreshInteractions();

  async function sendInteraction(action, data = {}) {
    const response = await fetch('/api/posts/' + encodeURIComponent(post.id) + '/' + action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Não foi possível salvar a interação.');
    post = result;
    onUpdate(post);
    refreshInteractions();
  }

  card.querySelectorAll('[data-action]').forEach((button) => {
    button.disabled = !interactive;
    button.addEventListener('click', async () => {
      const action = button.dataset.action;
      if (action === 'comments') {
        comments.hidden = !comments.hidden;
        button.setAttribute('aria-expanded', String(!comments.hidden));
        if (!comments.hidden) commentForm.elements.text.focus();
        return;
      }
      button.disabled = true;
      try {
        await sendInteraction(action);
      } catch (error) {
        notify(error.message);
      } finally {
        button.disabled = false;
      }
    });
  });

  commentForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = commentForm.querySelector('button');
    const status = commentForm.querySelector('.comment-status');
    button.disabled = true;
    status.textContent = 'Salvando…';
    try {
      await sendInteraction('comments', {
        text: commentForm.elements.text.value.trim(),
      });
      commentForm.elements.text.value = '';
      status.textContent = 'Comentário adicionado.';
    } catch (error) {
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });
  return card;
}

export async function initCommunity() {
  const list = document.getElementById('posts');
  const form = document.getElementById('post-form');
  const status = document.getElementById('post-status');
  const button = form.querySelector('button[type="submit"]');
  const dialog = document.getElementById('post-dialog');
  const filters = document.getElementById('community-filters');
  const pagination = document.getElementById('posts-pagination');
  const pageButtons = document.getElementById('posts-pages');
  const previous = document.getElementById('posts-previous');
  const next = document.getElementById('posts-next');
  const pageSize = 8;
  let allPosts = [...posts];
  let selectedCommunity = ''; // Cada abertura começa sem filtro.
  let page = 1;
  let interactive = false;

  communities.forEach((community) => {
    const option = document.createElement('option');
    option.value = option.textContent = community.name;
    form.elements.community.append(option);
  });

  const filterOptions = [{ name: 'Todas as comunidades', initials: 'Todas' }, ...communities];
  filterOptions.forEach((community, index) => {
    const filter = template('community-filter-template');
    filter.dataset.community = index === 0 ? '' : community.name;
    fill(filter, { name: community.name, initials: community.initials });
    filter.addEventListener('click', () => {
      selectedCommunity = filter.dataset.community;
      page = 1;
      renderFeed();
    });
    filters.append(filter);
  });

  function updateCachedPost(updated) {
    allPosts = allPosts.map((post) => post.id === updated.id ? updated : post);
  }

  // Primeiro filtra os dados; depois recorta os oito itens da página atual.
  function renderFeed() {
    const filtered = allPosts.filter((post) =>
      !selectedCommunity || (post.community || 'Honda CG 160') === selectedCommunity,
    );
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, totalPages);
    const start = (page - 1) * pageSize;
    const visible = filtered.slice(start, start + pageSize);
    list.replaceChildren(...visible.map((post) => createPostCard(post, interactive, updateCachedPost)));
    document.getElementById('feed-title').textContent = selectedCommunity || 'Últimos relatos';
    document.getElementById('feed-status').textContent = filtered.length
      ? `Mostrando ${start + 1}–${start + visible.length} de ${filtered.length} publicações`
      : 'Nenhuma publicação nesta comunidade.';
    document.getElementById('posts-empty').hidden = filtered.length > 0;

    filters.querySelectorAll('button').forEach((filter) => {
      const name = filter.dataset.community;
      const count = allPosts.filter((post) => !name || (post.community || 'Honda CG 160') === name).length;
      filter.classList.toggle('is-selected', name === selectedCommunity);
      filter.setAttribute('aria-pressed', String(name === selectedCommunity));
      fill(filter, { count: `${count} ${count === 1 ? 'publicação' : 'publicações'}` });
    });

    pagination.hidden = totalPages <= 1;
    previous.disabled = page === 1;
    next.disabled = page === totalPages;
    document.getElementById('posts-page-status').textContent = `Página ${page} de ${totalPages}`;
    pageButtons.replaceChildren();
    for (let number = 1; number <= totalPages; number++) {
      const control = document.createElement('button');
      control.type = 'button';
      control.className = 'button button-secondary';
      control.textContent = number;
      control.setAttribute('aria-label', `Página ${number}`);
      if (number === page) control.setAttribute('aria-current', 'page');
      control.addEventListener('click', () => changePage(number));
      pageButtons.append(control);
    }
  }

  function changePage(number) {
    page = number;
    renderFeed();
    document.getElementById('feed-title').scrollIntoView({ block: 'start' });
  }
  previous.addEventListener('click', () => changePage(page - 1));
  next.addEventListener('click', () => changePage(page + 1));

  document.getElementById('create-post').addEventListener('click', () => {
    if (!button.disabled) status.textContent = '';
    form.elements.community.value = selectedCommunity || communities[0].name;
    dialog.showModal();
  });

  // Exemplos continuam visíveis quando o site é aberto no GitHub Pages.
  renderFeed();

  try {
    const response = await fetch('/api/posts');
    if (!response.ok) throw new Error('API indisponível');
    allPosts = await response.json();
    interactive = true;
    renderFeed();
  } catch {
    status.textContent = 'Para publicar, abra o site pelo servidor local com npm start.';
    button.disabled = true;
    return;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    button.disabled = true;
    status.textContent = 'Publicando…';

    const post = {
      tag: form.elements.tag.value,
      community: form.elements.community.value,
      title: form.elements.title.value.trim(),
      description: form.elements.description.value.trim(),
    };

    try {
      // O navegador envia JSON; o Node grava o arquivo e devolve a postagem criada.
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(post),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);

      allPosts.unshift(result);
      if (selectedCommunity) selectedCommunity = result.community;
      page = 1;
      renderFeed();
      form.reset();
      status.textContent = 'Postagem publicada com sucesso!';
      dialog.close();
      notify('Postagem publicada com sucesso!');
    } catch (error) {
      status.textContent = error.message || 'Não foi possível publicar. Tente novamente.';
    } finally {
      button.disabled = false;
    }
  });
}
