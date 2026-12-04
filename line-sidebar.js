// Garden map adaptation of React Bits Line Sidebar by David Haz.
// https://reactbits.dev/components/line-sidebar · License: licenses/react-bits.txt
{
  const list = document.querySelector('.garden-lines');
  const links = [...list.querySelectorAll('a')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function clearProximity() {
    for (const link of links) link.style.removeProperty('--near');
  }

  list.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || reducedMotion.matches) return;
    const centers = links.map(link => {
      const bounds = link.getBoundingClientRect();
      return bounds.top + bounds.height / 2;
    });
    links.forEach((link, index) => {
      const proximity = Math.max(0, 1 - Math.abs(event.clientY - centers[index]) / 100);
      const effect = proximity * proximity * (3 - 2 * proximity);
      link.style.setProperty('--near', effect.toFixed(3));
    });
  });
  list.addEventListener('pointerleave', clearProximity);
  list.addEventListener('pointercancel', clearProximity);
  list.closest('dialog').addEventListener('close', clearProximity);
  reducedMotion.addEventListener('change', clearProximity);
}
