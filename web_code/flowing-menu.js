/* Adapted for the garden doors from React Bits Flowing Menu, © 2026 David Haz.
   https://reactbits.dev/components/flowing-menu — see licenses/react-bits.txt. */
(() => {
  const menu = document.querySelector('.door-ribbons');
  const rows = [...menu.querySelectorAll('.door-ribbon')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const band = document.createElement('span');
  band.className = 'flow-band';
  band.hidden = true;
  band.setAttribute('aria-hidden', 'true');
  menu.prepend(band);

  for (const row of rows) {
    const part = row.querySelector('.ribbon-copy');
    const track = document.createElement('span');
    track.className = 'flow-track';
    row.append(track);
    track.append(part);

    function fitTrack() {
      // Measure the local width before the Illustrator ribbon's rotation.
      const step = parseFloat(getComputedStyle(part).width);
      if (!step) return;
      const count = Math.ceil(row.clientWidth / step) + 1;
      while (track.children.length < count) {
        const copy = part.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        track.append(copy);
      }
      while (track.children.length > count) track.lastElementChild.remove();
      track.style.setProperty('--flow-step', step + 'px');
      track.style.setProperty('--flow-duration', step / 34 + 's');
    }
    fitTrack();
    const observer = new ResizeObserver(fitTrack);
    observer.observe(row);
    observer.observe(part);
  }

  new IntersectionObserver(([entry]) => {
    menu.classList.toggle('flow-visible', entry.intersectionRatio > .001);
  }, { threshold: [0, .001] }).observe(menu);

  let activeRow = null;
  let frame = 0;
  let previousTime = 0;
  let leadingDown = true;
  const upper = { position: 0, target: 0, velocity: 0 };
  const lower = { position: 0, target: 0, velocity: 0 };

  function spring(edge, omega, dt) {
    const force = (edge.target - edge.position) * omega * omega - 1.65 * omega * edge.velocity;
    edge.velocity += force * dt;
    edge.position += edge.velocity * dt;
  }

  function paintBand(now) {
    const elapsed = Math.min((now - previousTime) / 1000, .05);
    previousTime = now;
    const steps = Math.max(1, Math.ceil(elapsed * 240));
    for (let i = 0; i < steps; i++) {
      spring(upper, leadingDown ? 12 : 21, elapsed / steps);
      spring(lower, leadingDown ? 21 : 12, elapsed / steps);
    }
    const settled = reduced.matches || [upper, lower].every(edge =>
      Math.abs(edge.target - edge.position) < .1 && Math.abs(edge.velocity) < 2
    );
    if (settled) {
      for (const edge of [upper, lower]) { edge.position = edge.target; edge.velocity = 0; }
    }
    band.style.clipPath = 'inset(' + upper.position + 'px 0 ' +
      (menu.clientHeight - Math.max(upper.position, lower.position)) + 'px 0)';
    if (settled && !activeRow) band.hidden = true;
    frame = settled ? 0 : requestAnimationFrame(paintBand);
  }

  function half(row, event) {
    const rect = row.getBoundingClientRect();
    const matrix = new DOMMatrix(getComputedStyle(menu).transform);
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    return dy * matrix.a - dx * matrix.b < 0 ? 'top' : 'bottom';
  }

  function moveBand(row, side) {
    const anchor = row || activeRow;
    if (!anchor) return;
    if (row) band.hidden = false;
    const top = anchor.offsetTop;
    const bottom = top + anchor.offsetHeight;
    const edge = side === 'top' ? top : bottom;
    if (row && !activeRow && !frame) upper.position = lower.position = edge;
    upper.target = row ? top : edge;
    lower.target = row ? bottom : edge;
    leadingDown = upper.target + lower.target >= upper.position + lower.position;
    activeRow = row;
    if (!frame) {
      previousTime = performance.now();
      paintBand(previousTime);
    }
  }

  new ResizeObserver(() => {
    if (activeRow) moveBand(activeRow, 'top');
  }).observe(menu);
  for (const row of rows) {
    row.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') moveBand(row, half(row, event));
    });
    row.addEventListener('focus', () => {
      if (row.matches(':focus-visible')) moveBand(row, 'top');
    });
  }
  menu.addEventListener('pointerleave', event => {
    const focused = menu.querySelector(':focus-visible');
    if (focused) moveBand(focused, 'top');
    else if (activeRow) moveBand(null, half(activeRow, event));
  });
  menu.addEventListener('focusout', event => {
    if (!menu.contains(event.relatedTarget)) {
      const hovered = rows.find(row => row.matches(':hover'));
      moveBand(hovered, 'bottom');
    }
  });
})();
