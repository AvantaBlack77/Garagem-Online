import { posts } from '../data/posts.js';
import { template, fill, notify } from '../core/ui.js';

// Os dados viram um cartão HTML. textContent mantém o conteúdo como texto.
function createPostCard(post) {
  const card = template('post-template');
  fill(card, {
    author: post.author || 'Você',
    title: post.title,
    preview: post.description ?? post.preview,
    initials: post.initials || 'VC',
    tag: post.tag || 'Relato',
    date: post.createdAt
      ? new Date(post.createdAt).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })
      : 'Relato da comunidade',
  });
  return card;
}

export async function initCommunity() {
  const list = document.getElementById('posts');
  const form = document.getElementById('post-form');
  const status = document.getElementById('post-status');
  const button = form.querySelector('button[type="submit"]');
  const dialog = document.getElementById('post-dialog');
  document.getElementById('create-post').addEventListener('click', () => dialog.showModal());

  // Exemplos continuam visíveis quando o site é aberto no GitHub Pages.
  list.replaceChildren(...posts.slice(0, 2).map(createPostCard));

  try {
    const response = await fetch('/api/posts');
    if (!response.ok) throw new Error('API indisponível');
    const savedPosts = await response.json();
    list.prepend(...savedPosts.map(createPostCard));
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

      list.prepend(createPostCard(result));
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
