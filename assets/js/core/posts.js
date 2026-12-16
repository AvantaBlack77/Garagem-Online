// Compatibilidade com postagens antigas e exemplos estáticos.
export function completePost(post) {
  return {
    ...post,
    description: post.description ?? post.preview,
    author: post.author || 'Usuario',
    initials: post.initials || 'US',
    tag: post.tag || 'Relato',
    community: post.community || 'Honda CG 160',
    likes: post.likes ?? 0,
    useful: post.useful ?? 0,
    comments: post.comments || [],
  };
}
