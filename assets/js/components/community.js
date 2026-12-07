import { posts } from '../data/posts.js';
import { read, save } from '../core/storage.js';
import { template, fill, renderIcons, notify } from '../core/ui.js';

export function initCommunity() {
  const container = document.getElementById('posts');
  const dialog = document.getElementById('community-dialog');
  const stored = read('likes', []);
  const likes = posts.map((post, index) => Array.isArray(stored) && stored[index] === true);

  function showPosts(selected = posts) {
    const content = document.getElementById('community-dialog-content');
    content.replaceChildren(
      ...selected.map((post) => {
        const article = template('post-detail-template');
        fill(article, { author: post.author, title: post.title, text: post.text });
        return article;
      }),
    );
    dialog.showModal();
  }

  posts.forEach((post, index) => {
    const card = template('post-template');
    fill(card, {
      author: post.author,
      title: post.title,
      preview: post.preview,
      initials: post.initials,
      tag: post.tag,
    });
    const like = card.querySelector('[data-like]');
    like.dataset.like = index;
    like.setAttribute('aria-label', 'Curtir: ' + post.title);

    function renderLike() {
      like.setAttribute('aria-pressed', String(likes[index]));
      like.querySelector('[data-count]').textContent = post.likes + Number(likes[index]);
    }

    like.addEventListener('click', () => {
      likes[index] = !likes[index];
      renderLike();
      if (!save('likes', likes)) notify('Curtida aplicada apenas nesta visita.');
    });
    card.querySelector('[data-read]').addEventListener('click', () => showPosts([post]));
    renderLike();
    renderIcons(card);
    container.append(card);
  });
  document.getElementById('all-posts').addEventListener('click', () => showPosts());
}
