// Fades blocks in as they enter the screen. Content stays visible without JS
// (the hidden state needs html.js) and under reduced motion (CSS).
export function initReveal(): void {
  const items = document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)');
  if (!('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      en.target.classList.add('is-in');
      io.unobserve(en.target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach((el, i) => {
    const d = el.dataset.revealDelay;
    if (d) el.style.transitionDelay = `${d}ms`;
    else if (el.parentElement?.hasAttribute('data-reveal-group')) el.style.transitionDelay = `${(i % 4) * 70}ms`;
    io.observe(el);
  });
}
