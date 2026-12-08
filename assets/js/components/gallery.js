import { gallery } from '../data/gallery.js';

export function initGallery() {
  const image = document.getElementById('landing-photo');
  const indicators = document.getElementById('gallery-indicators');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0;
  let timer;
  let animation;

  gallery.forEach((slide) => {
    const preload = new Image();
    preload.src = slide.image;
  });
  const dots = gallery.map(() => document.createElement('span'));
  indicators.append(...dots);

  function render() {
    const slide = gallery[selected];
    image.src = slide.image;
    image.alt = slide.alt;
    image.style.objectPosition = slide.position;
    dots.forEach((dot, index) => dot.classList.toggle('active', index === selected));
  }

  function schedule() {
    clearInterval(timer);
    animation?.cancel();
    if (reducedMotion.matches || document.hidden) return;
    timer = setInterval(() => {
      if (reducedMotion.matches || document.hidden) return;
      selected = (selected + 1) % gallery.length;
      render();
      animation?.cancel();
      animation = image.animate([{ opacity: 0.4 }, { opacity: 1 }], {
        duration: 800,
        easing: 'ease-out',
      });
    }, 6000);
  }

  reducedMotion.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);
  render();
  schedule();
}
