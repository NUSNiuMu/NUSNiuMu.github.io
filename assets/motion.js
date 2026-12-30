// Desktop and mobile edits share a timeline. Keep the playhead on rotation.
for (const video of document.querySelectorAll('video[data-mobile]')) {
  const narrow = matchMedia('(max-width: 42rem)');
  const desktop = video.getAttribute('src');
  const { width, height, poster } = video;
  function layout() {
    const source = narrow.matches ? video.dataset.mobile : desktop;
    if (video.getAttribute('src') === source) return;
    const playing = !video.paused;
    const elapsed = video.currentTime;
    video.poster = narrow.matches ? video.dataset.mobilePoster : poster;
    video.width = narrow.matches ? Number(video.dataset.mobileWidth || 884) : width;
    video.height = narrow.matches ? Number(video.dataset.mobileHeight || 724) : height;
    if (elapsed) video.preload = 'metadata';
    video.src = source;
    if (elapsed) video.currentTime = elapsed;
    if (playing) video.play().catch(() => {});
  }
  layout();
  narrow.addEventListener('change', layout);
}

// The links also open the relevant video segment without JavaScript.
for (const film of document.querySelectorAll('[data-chapters]')) {
  const video = film.querySelector('video');
  const toggle = film.querySelector('.motion-toggle');
  const list = film.querySelector('.chapters');
  const markers = [...list.querySelectorAll('a')];
  const seconds = markers.map(item => Number(item.hash.slice(3)));
  let active;
  function indicate() {
    if (video.readyState === 0 && !video.currentTime) return;
    let i = seconds.length - 1;
    while (i > 0 && video.currentTime + .001 < seconds[i]) i--;
    const current = markers[i];
    if (active === current) return;
    active?.removeAttribute('aria-current');
    active = current;
    active.setAttribute('aria-current', 'true');
    if (list.scrollHeight > list.clientHeight && !list.matches(':hover, :focus-within')) {
      const y = active.offsetTop - list.scrollTop;
      if (y < 0 || y + active.offsetHeight > list.clientHeight) {
        list.scrollTop = active.offsetTop - list.clientHeight / 3;
      }
    }
  }
  markers.forEach((link, i) => link.addEventListener('click', event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (toggle?.classList.contains('is-paused')) toggle.click();
    video.currentTime = seconds[i];
    video.play().catch(() => { video.controls = true; });
    indicate();
  }));
  video.addEventListener('loadeddata', indicate);
  video.addEventListener('timeupdate', indicate);
  video.addEventListener('seeked', indicate);
  indicate();
}
