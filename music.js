// His sets, streamed from the official players. The video stays out of sight when the browser allows it.
// If the browser won't start a player it can't see, the player shows itself so one press on play fixes it.
const SETS = [
  { v: 'lc6uJdDn9OU', name: 'OK OK' },
  { v: 'gfF8jzBVWvM', name: 'Alexandra Palace, London' },
  { v: 'o_N5JQYHJXk', name: 'Green Room Set, Rome' },
  { v: 'mDtud5fLgFQ', name: 'Mexico City mixtape' },
  { v: '0sZF6YzhrRU', name: 'under the fabric' },
  { v: 'GiXKukOtmeE', name: 'USB002: every show' },
  { v: 'Ov4vLRZumzE', name: 'Delilah' },
  { v: 'L-mnxV3fPAA', name: 'Marea' },
  { v: '7AvL9FIp020', name: 'adore u' },
];
const SPOTIFY = 'https://open.spotify.com/embed/artist/4oLeXFyACqeem2VImYeBFe';
let player = null, ready = false, setIdx = 0, entered = false, muted = false;
let keepVisible = false, hiddenAt = 0, watchdog = null, errs = 0;
const frameEl = $('frame'), label = t => $('now').textContent = t;

SETS.forEach((s, i) => { const b = document.createElement('button'); b.textContent = s.name; b.onclick = () => play(i); $('sets').appendChild(b); });
{ const b = document.createElement('button'); b.textContent = 'Spotify'; b.onclick = spotify; $('sets').appendChild(b); }
function mark(i) { [...$('sets').children].forEach((b, k) => b.classList.toggle('on', k === i)); }

function reveal(msg) { frameEl.className = 'show'; label(msg); }
function hide() { if (!keepVisible && frameEl.className === 'show') { frameEl.className = ''; hiddenAt = Date.now(); } }
function arm() {                      // a few seconds after asking for sound, check it actually started
  clearTimeout(watchdog);
  watchdog = setTimeout(() => {
    if (!entered || frameEl.className === 'spotify') return;
    if (!window.YT || !ready) return reveal('music player was blocked by the browser');
    if (player.getPlayerState() !== 1) reveal('press ▶ on the video once');
  }, 4500);
}
function play(i) {
  setIdx = i; mark(i); label('♪ ' + SETS[i].name); $('sets').classList.remove('open');
  if (frameEl.className === 'spotify') { frameEl.className = keepVisible ? 'show' : ''; frameEl.innerHTML = '<div id="yt"></div>'; ready = false; makePlayer(); }
  else if (ready) player.loadVideoById(SETS[i].v);
  if (entered) arm();
}
function spotify() {
  mark(SETS.length); label('♪ Spotify: press play'); frameEl.className = 'spotify'; $('sets').classList.remove('open');
  frameEl.innerHTML = `<iframe src="${SPOTIFY}" allow="autoplay; encrypted-media"></iframe>`; player = null; ready = false;
}
function makePlayer() {
  player = new YT.Player('yt', { videoId: SETS[setIdx].v, playerVars: { playsinline: 1, rel: 0 },
    events: {
      onReady: () => { ready = true; player.setVolume(100); muted ? player.mute() : player.unMute(); if (entered) { player.playVideo(); arm(); } },
      onStateChange: e => {
        if (e.data === 1) { errs = 0; label('♪ ' + SETS[setIdx].name); setTimeout(hide, 800); }
        else if (e.data === 2 && hiddenAt && Date.now() - hiddenAt < 4000) {       // it stopped because we hid it: keep it on screen
          keepVisible = true; reveal('♪ ' + SETS[setIdx].name); player.playVideo(); }
        else if (e.data === 0) play((setIdx + 1) % SETS.length);
      },
      onError: e => { if (++errs >= SETS.length) reveal('player error ' + e.data); else play((setIdx + 1) % SETS.length); },
    } });
}
window.onYouTubeIframeAPIReady = makePlayer;
{ const t = document.createElement('script'); t.src = 'https://www.youtube.com/iframe_api'; t.onerror = () => label('music script blocked'); document.head.appendChild(t); }
mark(0); label('♪ ' + SETS[0].name);
$('now').onclick = () => $('sets').classList.toggle('open');
$('skip').onclick = () => play((setIdx + 1) % SETS.length);
$('mute').onclick = () => { muted = !muted; $('mute').textContent = muted ? '🔇' : '🔊'; if (ready) muted ? player.mute() : player.unMute(); };
$('go').onclick = () => { $('gate').remove(); entered = true; if (ready) { player.unMute(); player.playVideo(); } arm(); };
if (location.hash.startsWith('#auto')) $('gate').remove();
