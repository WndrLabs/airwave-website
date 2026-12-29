// A station's page: the mini player, "Listen on Chromecast" in Chrome, and "Listen in Skywave",
// which opens the app on the station or, when the app isn't installed, the App Store.
(() => {
  const root = document.getElementById('player');
  if (!root) return;
  const d = root.dataset;
  const button = root.querySelector('.play');
  const statusText = root.querySelector('.status-text');
  const unavailable = root.querySelector('.unavailable');
  // Anonymous statistics (Scruter): the same events and properties as the app. Until Scruter's
  // script has loaded, events wait in its queue (it reads scruter.q when it starts).
  const stats = { station: d.name, station_id: d.key, country: d.country || 'none', genre: d.genre || 'none', platform: 'web' };
  window.scruter = window.scruter || function () { (window.scruter.q = window.scruter.q || []).push(arguments); };
  function track(name, extra) {
    window.scruter(name, { props: { ...stats, ...extra } });
  }
  track('station_view');

  const audio = new Audio();
  audio.preload = 'none';
  let hls = null;
  let state = 'idle';
  /** The Chromecast's name while one is connected (below); null otherwise. */
  let castingTo = null;

  // An http stream can't play on an https page: try its https address, else the app plays it.
  const stream = location.protocol === 'https:' && d.stream.startsWith('http:') ? `https:${d.stream.slice(5)}` : d.stream;

  function setState(next) {
    state = next;
    root.dataset.state = next;
    button.setAttribute('aria-label', next === 'playing' ? d.tPause : d.tPlay);
    statusText.textContent = next === 'loading' ? d.tLoading : castingTo ? d.tOn.replace('{device}', castingTo) : d.tLive;
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = next === 'playing' ? 'playing' : 'paused';
  }

  function fail() {
    stop();
    root.classList.add('failed');
    unavailable.hidden = false;
  }

  function stop() {
    if (hls) { hls.destroy(); hls = null; }
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    setState('idle');
  }

  function loadHls() {
    return new Promise((resolve, reject) => {
      if (window.Hls) return resolve(window.Hls);
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/hls.js/1.5.13/hls.min.js';
      s.onload = () => resolve(window.Hls);
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  async function play() {
    track('station_play', { source: 'website' });
    setState('loading');
    unavailable.hidden = true;
    root.classList.remove('failed');
    try {
      // Live radio: start from the live edge each time, never where it was paused.
      if (d.hls === '1' && !audio.canPlayType('application/vnd.apple.mpegurl')) {
        const Hls = await loadHls();
        if (!Hls || !Hls.isSupported()) return fail();
        hls = new Hls({ liveDurationInfinity: true });
        hls.on(Hls.Events.ERROR, (_, e) => e.fatal && fail());
        hls.loadSource(stream);
        hls.attachMedia(audio);
      } else {
        audio.src = stream;
      }
      await audio.play();
    } catch (e) {
      if (e && e.name === 'NotAllowedError') setState('idle');
      else fail();
    }
  }

  audio.addEventListener('playing', () => setState('playing'));
  audio.addEventListener('waiting', () => state !== 'idle' && setState('loading'));
  audio.addEventListener('error', () => state !== 'idle' && fail());
  // While a Chromecast is connected, the play button and the media keys drive it instead.
  let cast = null;
  const start = () => (cast?.connected() ? cast.play() : play());
  const halt = () => (cast?.connected() ? cast.stop() : stop());
  button.addEventListener('click', () => (state === 'idle' ? start() : halt()));

  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: d.name,
      artist: 'Skywave',
      artwork: d.logo ? [{ src: d.logo, sizes: '512x512' }] : [],
    });
    navigator.mediaSession.setActionHandler('play', start);
    navigator.mediaSession.setActionHandler('pause', halt);
    navigator.mediaSession.setActionHandler('stop', halt);
  }

  // Chromecast, in Chrome on a computer or on Android: Google's Cast library looks for Chromecasts
  // on the network, and "Listen on Chromecast" shows when there's one. Chrome's own dialog picks
  // the device (and stops casting). Google's default media receiver then plays the station's
  // stream itself, as the app asks it to (src/player/cast.ts in the app's repo), and this page goes
  // quiet. Safari, Firefox and iPhone have no Cast: nothing shows.
  const listenOn = root.querySelector('.listen-on');
  const castFailed = root.querySelector('.cast-failed');
  if (listenOn && window.chrome && !/CriOS|EdgiOS|iPhone|iPad|iPod/.test(navigator.userAgent)) {
    window.__onGCastApiAvailable = (available) => {
      if (available) cast = setUpCast();
    };
    const later = window.requestIdleCallback || ((f) => setTimeout(f, 1500));
    later(() => {
      const s = document.createElement('script');
      s.src = 'https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';
      s.async = true;
      document.head.appendChild(s);
    });
  }

  function setUpCast() {
    const framework = window.cast.framework;
    const media = window.chrome.cast.media;
    const context = framework.CastContext.getInstance();
    context.setOptions({
      receiverApplicationId: media.DEFAULT_MEDIA_RECEIVER_APP_ID,
      // A Chromecast already playing from this site (another station's page) is joined, not reloaded.
      autoJoinPolicy: window.chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED,
    });
    const remote = new framework.RemotePlayer();
    const controller = new framework.RemotePlayerController(remote);
    const name = listenOn.querySelector('.cast-name');
    // Between asking the Chromecast to play and its answer: its idle state then says nothing.
    let loading = false;

    const showButton = () => {
      listenOn.hidden = context.getCastState() === framework.CastState.NO_DEVICES_AVAILABLE;
    };
    context.addEventListener(framework.CastContextEventType.CAST_STATE_CHANGED, showButton);
    showButton();

    /** Whether the Chromecast holds this station (the app loads it with the same address). */
    const holdsUs = () => remote.mediaInfo?.contentId === d.stream;
    /** The play button shows the Chromecast's state when it's this station, stopped otherwise. */
    const sync = () => {
      const playing = holdsUs() ? remote.playerState : null;
      setState(playing === media.PlayerState.PLAYING ? 'playing' : playing === media.PlayerState.BUFFERING ? 'loading' : 'idle');
    };

    function load() {
      const session = context.getCurrentSession();
      if (!session) return;
      const info = new media.MediaInfo(d.stream, d.hls === '1' ? 'application/x-mpegURL' : d.codec.toUpperCase() === 'AAC' ? 'audio/aac' : 'audio/mpeg');
      info.streamType = media.StreamType.LIVE;
      info.metadata = new media.MusicTrackMediaMetadata();
      info.metadata.title = d.name;
      info.metadata.artist = 'Skywave';
      if (d.logo) info.metadata.images = [new window.chrome.cast.Image(d.logo)];
      const request = new media.LoadRequest(info);
      request.autoplay = true;
      loading = true;
      castFailed.hidden = true;
      setState('loading');
      session.loadMedia(request).then(
        () => {
          loading = false;
          track('station_play', { source: 'chromecast' });
          // Its state may still be the one from before: the next change then shows.
          if (holdsUs() && remote.playerState !== media.PlayerState.IDLE) sync();
        },
        () => {
          loading = false;
          setState('idle');
          castFailed.hidden = false;
        },
      );
    }

    // Playing, buffering, stopped (here, from Google Home, or by the stream failing there).
    controller.addEventListener(framework.RemotePlayerEventType.PLAYER_STATE_CHANGED, () => {
      if (!remote.isConnected || loading) return;
      sync();
      const failed = context.getCurrentSession()?.getMediaSession()?.idleReason === media.IdleReason.ERROR;
      if (remote.playerState === media.PlayerState.IDLE && failed && holdsUs()) castFailed.hidden = false;
    });

    // Connected (picked in Chrome's dialog, or joined): this page goes quiet. Disconnected (stopped
    // in the dialog, the Chromecast gone): back to this page, stopped.
    controller.addEventListener(framework.RemotePlayerEventType.IS_CONNECTED_CHANGED, () => {
      if (remote.isConnected) {
        stop();
        castingTo = context.getCurrentSession()?.getCastDevice()?.friendlyName || 'Chromecast';
        name.textContent = castingTo;
        listenOn.classList.add('on');
        sync();
      } else {
        castingTo = null;
        loading = false;
        castFailed.hidden = true;
        name.textContent = 'Chromecast';
        listenOn.classList.remove('on');
        setState('idle');
      }
    });

    listenOn.querySelector('.cast').addEventListener('click', () => {
      // Picked a device (or another one): the station plays there. Closed the dialog: nothing.
      context.requestSession().then(
        () => {
          if (!(holdsUs() && remote.playerState === media.PlayerState.PLAYING)) load();
        },
        () => {},
      );
    });

    return {
      connected: () => remote.isConnected,
      play: load,
      stop: () => controller.stop(),
    };
  }

  // "Listen in Skywave": on iPhone, the app's link; if the page is still showing a moment later,
  // the app isn't installed, so the App Store. On Windows, the Microsoft
  // Store. Elsewhere, the App Store (and the phone's camera
  // or a link sent to oneself does the rest).
  const open = root.querySelector('.open-app');
  open.addEventListener('click', () => track('open_app'));
  const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!iOS) {
    open.href = document.documentElement.classList.contains('on-windows') ? d.storeWindows : d.store;
    return;
  }
  open.addEventListener('click', (e) => {
    e.preventDefault();
    stop();
    const started = Date.now();
    const timer = setTimeout(() => {
      if (!document.hidden && Date.now() - started < 3000) location.href = d.store;
    }, 1600);
    document.addEventListener('visibilitychange', () => document.hidden && clearTimeout(timer), { once: true });
    location.href = d.app;
  });
})();

// The song on air and the last songs, for stations whose stream sends titles: read every minute
// from Skywave's API while the page is visible. Any failure leaves the page as it was.
(() => {
  const root = document.getElementById('player');
  const url = root?.dataset.titles;
  if (!url) return;
  const lang = root.dataset.lang || document.documentElement.lang || 'en';
  const now = root.querySelector('.np-now');
  const nowSong = now?.querySelector('.np-song');
  const section = document.getElementById('tracks');
  const list = section?.querySelector('ol');
  const clock = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit' });

  // "Artist - Title" → artist in bold, then the title.
  function song(text, el, bold) {
    el.textContent = '';
    const at = text.indexOf(' - ');
    if (at <= 0) {
      el.append(bold ? Object.assign(document.createElement('strong'), { textContent: text }) : text);
      return;
    }
    const artist = text.slice(0, at);
    const title = text.slice(at + 3);
    if (bold) {
      el.append(Object.assign(document.createElement('strong'), { textContent: artist }), ` — ${title}`);
    } else {
      el.append(`${artist} `, Object.assign(document.createElement('span'), { textContent: `— ${title}` }));
    }
  }

  function render(data) {
    const current = data && typeof data.now?.title === 'string' ? data.now.title : null;
    if (now && nowSong) {
      if (current) song(current, nowSong, true);
      now.hidden = !current;
    }
    const recent = Array.isArray(data?.recent) ? data.recent.filter((r) => typeof r?.title === 'string').slice(0, 5) : [];
    if (section && list) {
      list.textContent = '';
      for (const r of recent) {
        const li = document.createElement('li');
        const time = document.createElement('time');
        if (Number.isFinite(r.at)) {
          const date = new Date(r.at * 1000);
          time.dateTime = date.toISOString();
          time.textContent = clock.format(date);
        }
        const text = document.createElement('span');
        text.className = 'song';
        song(r.title, text, false);
        li.append(time, text);
        list.append(li);
      }
      section.hidden = recent.length === 0;
    }
  }

  let timer = null;
  async function load() {
    clearTimeout(timer);
    try {
      const res = await fetch(url, { mode: 'cors', credentials: 'omit' });
      if (res.ok) render(await res.json());
    } catch {
      // Offline or the API down: keep what shows.
    }
    if (!document.hidden) timer = setTimeout(load, 60_000);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) load();
    else clearTimeout(timer);
  });
  load();
})();
