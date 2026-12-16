import { posts } from '../data/posts.js';
import { requestJson } from '../core/api.js';
import { completePost } from '../core/posts.js';
import { communities } from '../data/communities.js';
import { template, fill, notify, renderIcons } from '../core/ui.js';

function formatDate(value) {
  return value
    ? new Date(value).toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Data não informada';
}

// Montagem do cartão a partir do template HTML.
function createPostCard(post, interactive = false, onUpdate = () => {}) {
  const card = template('post-template');
  const comments = card.querySelector('.post-comments');
  const commentForm = card.querySelector('.comment-form');
  const commentList = card.querySelector('.comment-list');
  fill(card, {
    author: post.author,
    title: post.title,
    description: post.description,
    initials: post.initials,
    tag: post.tag,
    community: post.community,
    date: formatDate(post.createdAt),
  });
  if (post.createdAt) card.querySelector('time').dateTime = post.createdAt;
  renderIcons(card);

  function refreshInteractions() {
    fill(card, {
      likes: post.likes,
      useful: post.useful,
      commentCount: post.comments.length,
    });
    commentList.replaceChildren(
      ...post.comments.map((comment) => {
        const item = template('comment-template');
        fill(item, {
          author: comment.author,
          text: comment.text,
          date: formatDate(comment.createdAt),
        });
        return item;
      }),
    );
  }
  refreshInteractions();

  async function sendInteraction(action, data = {}) {
    post = completePost(
      await requestJson('/api/posts/' + encodeURIComponent(post.id) + '/' + action, {
        method: 'POST',
        data,
      }),
    );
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
  let allPosts = posts.map(completePost);
  let selectedCommunity = '';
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
    allPosts = allPosts.map((post) => (post.id === updated.id ? updated : post));
  }

  function belongsToCommunity(post, name) {
    return !name || post.community === name;
  }

  // Filtro por comunidade antes da paginação.
  function renderFeed() {
    const filtered = allPosts.filter((post) => belongsToCommunity(post, selectedCommunity));
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, totalPages);
    const start = (page - 1) * pageSize;
    const visible = filtered.slice(start, start + pageSize);
    list.replaceChildren(
      ...visible.map((post) => createPostCard(post, interactive, updateCachedPost)),
    );
    document.getElementById('feed-title').textContent = selectedCommunity || 'Últimos relatos';
    document.getElementById('feed-status').textContent = filtered.length
      ? `Mostrando ${start + 1}–${start + visible.length} de ${filtered.length} publicações`
      : 'Nenhuma publicação nesta comunidade.';
    document.getElementById('posts-empty').hidden = filtered.length > 0;

    filters.querySelectorAll('button').forEach((filter) => {
      const name = filter.dataset.community;
      const count = allPosts.filter((post) => belongsToCommunity(post, name)).length;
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

  // Exemplos para a versão estática, sem o servidor Node.
  renderFeed();

  // Carregamento das postagens salvas no servidor.
  try {
    allPosts = (await requestJson('/api/posts')).map(completePost);
    interactive = true;
    renderFeed();
  } catch {
    status.textContent = 'Para publicar, abra o site pelo servidor local com npm start.';
    button.disabled = true;
    return;
  }

  // Publicação sem recarregar a página.
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    button.disabled = true;
    status.textContent = 'Publicando…';

    // Dados preenchidos no formulário.
    const post = {
      tag: form.elements.tag.value,
      community: form.elements.community.value,
      title: form.elements.title.value.trim(),
      description: form.elements.description.value.trim(),
    };

    try {
      // Aguarda a confirmação de gravação no servidor.
      const result = completePost(await requestJson('/api/posts', { method: 'POST', data: post }));

      // Nova postagem no início do feed.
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
