import { posts } from '../data/posts.js';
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
function createPostCard(post, interactive = false) {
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
  document.getElementById('create-post').addEventListener('click', () => {
    if (!button.disabled) status.textContent = '';
    dialog.showModal();
  });

  // Exemplos continuam visíveis quando o site é aberto no GitHub Pages.
  list.replaceChildren(...posts.slice(0, 2).map((post) => createPostCard(post)));

  try {
    const response = await fetch('/api/posts');
    if (!response.ok) throw new Error('API indisponível');
    const savedPosts = await response.json();
    list.replaceChildren(...savedPosts.map((post) => createPostCard(post, true)));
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

      list.prepend(createPostCard(result, true));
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
