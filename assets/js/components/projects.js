import { projects } from '../data/projects.js';

export function initProjects() {
  const project = projects[0];
  document.getElementById('project-title').textContent = project.title;
  document.getElementById('project-description').textContent = project.description;
  document.getElementById('project-category').textContent = project.category;
  const image = document.getElementById('project-image');
  image.src = project.image;
  image.alt = project.alt;
}
