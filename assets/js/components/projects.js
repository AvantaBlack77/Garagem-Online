import { projects } from '../data/projects.js';

export function initProjects() {
  const dots = [...document.querySelectorAll('[data-slide]')];
  let selected = 0;

  function render() {
    const project = projects[selected];
    document.getElementById('project-title').textContent = project.title;
    document.getElementById('project-description').textContent = project.description;
    document.getElementById('project-category').textContent = project.category;
    const image = document.getElementById('project-image');
    image.src = project.image;
    image.alt = project.alt;
    dots.forEach((dot, index) => dot.setAttribute('aria-pressed', String(index === selected)));
  }

  dots.forEach((dot, index) =>
    dot.addEventListener('click', () => {
      selected = index;
      render();
    }),
  );
  document.getElementById('project-details').addEventListener('click', () => {
    document.getElementById('project-dialog-title').textContent = projects[selected].title;
    document.getElementById('project-dialog-description').textContent = projects[selected].detail;
    document.getElementById('project-dialog').showModal();
  });
  render();
}
