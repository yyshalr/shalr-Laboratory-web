const gardenMap = document.querySelector('#garden-map');
const mapButton = document.querySelector('#open-map');

mapButton.addEventListener('click', () => {
  gardenMap.showModal();
  gardenMap.querySelector('.map-panel').scrollTop = 0;
  mapButton.setAttribute('aria-expanded', 'true');
});
document.querySelector('#close-map').addEventListener('click', () => gardenMap.close());
gardenMap.addEventListener('close', () => mapButton.setAttribute('aria-expanded', String(gardenMap.open)));
gardenMap.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (link) {
    if (link.target === '_blank') return;
    gardenMap.close();
    if (link.hash && link.origin === location.origin) {
      document.getElementById(link.hash.slice(1))?.focus({ preventScroll: true });
    }
    return;
  }
  if (event.target === gardenMap && event.clientX >= gardenMap.getBoundingClientRect().right) {
    gardenMap.close();
  }
});

const chapters = [...document.querySelectorAll('main > .chapter')];
const navigationLinks = document.querySelectorAll('.top-links a, .map-links a');
// Keep each state in the same slot so a reversed scroll can retarget the
// in-flight transition. The real text remains available to assistive technology.
function locationField(selector, key) {
  const field = document.querySelector(selector);
  const reading = field.querySelector('.location-reading');
  const layers = new Map();
  for (const chapter of chapters) {
    const layer = document.createElement('span');
    layer.className = 'location-ink';
    layer.dataset.text = chapter.dataset[key];
    layer.setAttribute('aria-hidden', 'true');
    field.append(layer);
    layers.set(chapter, layer);
  }
  return (chapter, previous) => {
    if (previous) layers.get(previous).classList.remove('is-current');
    layers.get(chapter).classList.add('is-current');
    reading.textContent = chapter.dataset[key];
  };
}
const showName = locationField('#location-name', 'garden');
const showCaption = locationField('#location-caption', 'caption');
let currentChapter;
let scheduled = false;

function updateLocation() {
  scheduled = false;
  const readingLine = window.innerHeight * 0.35;
  const chapter = chapters.find(section => section.getBoundingClientRect().bottom > readingLine) ?? chapters.at(-1);
  if (chapter === currentChapter) return;
  if (currentChapter) {
    // A few pixels of wheel/touchpad drift at a boundary should keep the same label.
    const bounds = currentChapter.getBoundingClientRect();
    if (readingLine >= bounds.top - 10 && readingLine < bounds.bottom + 10) return;
  }
  showName(chapter, currentChapter);
  showCaption(chapter, currentChapter);
  currentChapter = chapter;
  for (const link of navigationLinks) {
    if (link.hash === '#' + chapter.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

function scheduleLocationUpdate() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(updateLocation);
}

window.addEventListener('scroll', scheduleLocationUpdate, { passive: true });
window.addEventListener('resize', scheduleLocationUpdate);
window.addEventListener('pageshow', scheduleLocationUpdate);
updateLocation();
document.querySelector('.location').classList.add('location-ready');

{
  const picture = document.querySelector('.hero-figure picture');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let visible = false;
  let angle = 0;
  let timer;

  function scheduleSpin() {
    clearTimeout(timer);
    if (!motion.matches) {
      angle = 0;
      picture.style.removeProperty('--mark-angle');
      return;
    }
    if (!visible || document.hidden) return;
    const delay = angle === 0 ? 400 + Math.random() * 500 : 1900 + Math.random() * 2800;
    timer = setTimeout(() => {
      const turn = 70 + Math.random() * 125;
      angle += Math.random() < .5 ? -turn : turn;
      picture.style.setProperty('--mark-angle', angle + 'deg');
      scheduleSpin();
    }, delay);
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    scheduleSpin();
  }).observe(picture);
  motion.addEventListener('change', scheduleSpin);
  document.addEventListener('visibilitychange', scheduleSpin);
}
