// Every film on a group's page plays the cut that fits the screen: the desktop
// cut on a wide screen, the phone cut on a narrow one. Beside it the steps are
// listed; the one on screen is lit, and pressing one plays the film from
// there. One film plays at a time. Without this script the page still plays
// the desktop cut.
const PHONE = matchMedia('(max-width: 699px)');
const videos = [];

for (const figure of document.querySelectorAll('figure.film')) {
  const video = figure.querySelector('video');
  const cuts = JSON.parse(figure.querySelector('script[type="application/json"]').textContent);
  const items = [...figure.parentElement.querySelectorAll('.steps li')];
  let times = cuts.desktop.at, startAt = 0;
  videos.push(video);

  // Until the film has loaded, the lit step is the one it opens at.
  const light = () => {
    const now = video.readyState ? video.currentTime : startAt;
    let at = 0;
    times.forEach((t, i) => { if (now >= t - 0.05) at = i; });
    items.forEach((item, i) => {
      item.classList.toggle('now', i === at);
      item.classList.toggle('past', i < at);
      item.querySelector('button').toggleAttribute('aria-current', i === at);
    });
  };

  const show = () => {
    const kind = PHONE.matches ? 'phone' : 'desktop';
    if (figure.dataset.cut === kind) return;
    const cut = cuts[kind];
    figure.dataset.cut = kind;
    startAt = 0;
    times = cut.at;
    video.poster = cut.poster;
    video.src = cut.src;
    items.forEach((item, i) => { item.querySelector('em').textContent = `${Math.floor(times[i] / 60)}:${String(Math.round(times[i] % 60)).padStart(2, '0')}`; });
    light();
  };

  items.forEach((item, i) => item.querySelector('button').addEventListener('click', () => {
    startAt = times[i];
    if (video.readyState) video.currentTime = startAt;
    video.play().catch(() => {});
    light();
  }));
  video.addEventListener('timeupdate', light);
  video.addEventListener('seeked', light);
  // A film opened at a step jumps there as soon as its length is known.
  video.addEventListener('loadedmetadata', () => { if (startAt) video.currentTime = startAt; });
  video.addEventListener('play', () => videos.forEach(other => { if (other !== video && !other.paused) other.pause(); }));
  PHONE.addEventListener('change', show);
  show();
}
