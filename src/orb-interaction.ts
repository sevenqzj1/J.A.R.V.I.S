const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function bindOrbInteraction() {
  const panels = document.querySelectorAll<HTMLElement>('.orbpanel');
  panels.forEach((panel) => {
    if (panel.dataset.pointerBound === 'true') return;
    panel.dataset.pointerBound = 'true';

    panel.addEventListener('pointermove', (event) => {
      if (reducedMotion || event.pointerType === 'touch') return;
      const rect = panel.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      panel.style.setProperty('--pointer-x', String((x - 0.5) * 2));
      panel.style.setProperty('--pointer-y', String((y - 0.5) * 2));
      panel.classList.add('pointer-active');
    }, { passive: true });

    panel.addEventListener('pointerleave', () => {
      panel.style.setProperty('--pointer-x', '0');
      panel.style.setProperty('--pointer-y', '0');
      panel.classList.remove('pointer-active');
    }, { passive: true });
  });
}

bindOrbInteraction();
new MutationObserver(bindOrbInteraction).observe(document.documentElement, {
  childList: true,
  subtree: true,
});
