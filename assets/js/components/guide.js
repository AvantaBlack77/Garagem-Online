export function initGuideSearch() {
  document.getElementById('lesson-search').addEventListener('input', (event) => {
    const query = event.target.value.toLocaleLowerCase('pt-BR').trim();
    let count = 0;
    document.querySelectorAll('.course-module').forEach((module) => {
      const lessons = [...module.querySelectorAll('[data-lesson]')];
      lessons.forEach((lesson) => {
        lesson.hidden = !lesson.textContent.toLocaleLowerCase('pt-BR').includes(query);
        if (!lesson.hidden) count++;
      });
      module.hidden = lessons.every((lesson) => lesson.hidden);
      if (query) module.open = true;
    });
    document.getElementById('lesson-status').textContent = count + ' conteúdos encontrados.';
  });
}
