const filter = document.querySelector('.project-filter');
const buttons = [...filter.querySelectorAll('button[data-filter]')];
const list = document.querySelector('#project-list');
const status = document.querySelector('.project-count');

function showCategory(category) {
  let visible = 0;
  for (const project of list.children) {
    project.hidden = category !== 'all' && project.dataset.category !== category;
    if (!project.hidden) visible += 1;
  }
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  }
  status.textContent = `${visible} 个项目`;
}

for (const button of buttons) {
  button.addEventListener('click', () => showCategory(button.dataset.filter));
}
for (const link of document.querySelectorAll('a[href="#projects"]')) {
  link.addEventListener('click', () => showCategory('all'));
}
filter.hidden = false;

// Keep the film user-initiated, including on phones with inline playback.
const film = document.querySelector('.film');
document.querySelector('.play-film').addEventListener('click', () => {
  film.play().catch(() => {}); // Native controls stay available if playback is blocked.
});

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function animateWhenVisible(section, label) {
  const videos = [...section.querySelectorAll('video[loop]')];
  const button = section.querySelector('.motion-toggle');
  const visible = new Set();
  let enabled = !reducedMotion.matches;
  function update() {
    const action = enabled ? '暂停' : '播放';
    button.setAttribute('aria-label', action + label);
    button.title = action + label;
    button.classList.toggle('is-paused', !enabled);
    for (const video of videos) {
      if (enabled && visible.has(video) && !document.hidden) {
        video.play().catch(() => {}); // Fall back to the poster in power-saving mode.
      } else {
        video.pause();
      }
    }
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    update();
  });
  for (const video of videos) observer.observe(video);
  button.hidden = false;
  button.addEventListener('click', () => { enabled = !enabled; update(); });
  document.addEventListener('visibilitychange', update);
  reducedMotion.addEventListener('change', () => { enabled = !reducedMotion.matches; update(); });
  update();
}

if ('IntersectionObserver' in window) {
  animateWhenVisible(document.querySelector('.front'), '三屏舞蹈');
  animateWhenVisible(document.querySelector('#swarm'), '无人机轨迹');
  animateWhenVisible(document.querySelector('#projects'), '项目预览');
}
