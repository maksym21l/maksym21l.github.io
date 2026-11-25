// Contact sheet: one delegated listener for the whole site (survives view transitions).
// Without JS the triggers are plain links to #contact in the footer.
let bound = false;

export function initSheet(): void {
  if (bound) return;
  bound = true;

  const getSheet = () => document.getElementById('contact-sheet') as HTMLDialogElement | null;

  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const opener = t.closest('[data-open-contacts]');
    const sheet = getSheet();
    if (opener && sheet && typeof sheet.showModal === 'function') {
      e.preventDefault();
      sheet.showModal();
      return;
    }
    if (sheet?.open && (t.closest('[data-close-sheet]') || t === sheet)) sheet.close();
  });

  // swipe down on the panel closes it
  let startY = 0, dy = 0, panel: HTMLElement | null = null;
  document.addEventListener('touchstart', (e) => {
    panel = (e.target as HTMLElement).closest('[data-sheet-panel]');
    if (!panel) return;
    startY = e.touches[0].clientY; dy = 0;
    panel.style.transition = 'none';
  }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (!panel) return;
    dy = Math.max(0, e.touches[0].clientY - startY);
    panel.style.transform = `translateY(${dy}px)`;
  }, { passive: true });
  document.addEventListener('touchend', () => {
    if (!panel) return;
    const p = panel; panel = null;
    p.style.transition = 'transform .25s cubic-bezier(.22,1,.36,1)';
    if (dy > 90) {
      p.style.transform = 'translateY(100%)';
      setTimeout(() => { getSheet()?.close(); p.style.transform = ''; }, 220);
    } else {
      p.style.transform = '';
    }
  });
}
