import { posts } from '../data/posts.js';
import { template, fill } from '../core/ui.js';

export function initCommunity() {
  const cards = posts.slice(0, 2).map((post) => {
    const card = template('post-template');
    fill(card, {
      author: post.author,
      title: post.title,
      preview: post.preview,
      initials: post.initials,
      tag: post.tag,
    });
    return card;
  });
  document.getElementById('posts').replaceChildren(...cards);
}
