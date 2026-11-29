import trackUrl from './audio/track.mp3?inline';
import beatMap from './audio/beat-map.json';

const preferenceKey = 'huajian-music-settings-v1';
const beats = beatMap.beats;
const beatPeriod = 60 / beatMap.bpm;
const continuousGestures = new Set(['drag', 'zoom', 'scroll']);

// Short, mostly unpitched envelopes keep the accent distinct from the sung melody.
const sounds = {
  drag:   [620, 270, 0.040, 0.055],
  zoom:   [780, 340, 0.044, 0.065],
  scroll: [780, 340, 0.044, 0.065],
  view:   [450, 160, 0.085, 0.115],
  mode:   [540, 205, 0.080, 0.100],
  petals: [1550, 980, 0.105, 0.090],
  poster: [1080, 510, 0.065, 0.100],
  page:   [910, 430, 0.055, 0.075],
  busStart: [330, 180, 0.120, 0.130],
  busStop: [220, 120, 0.095, 0.105],
  ticket: [830, 295, 0.090, 0.105],
  tear:   [2050, 310, 0.105, 0.140]
};

function loadPreferences() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(preferenceKey)); } catch {}
  return {
    volume: Number.isFinite(saved?.volume) ? Math.min(1, Math.max(0, saved.volume)) : 0.44,
    muted: saved?.muted === true
  };
}

// Locate the interval in the measured beat map. Extrapolate only beyond its ends.
function nextSlot(inputPosition, kind) {
  const earliest = inputPosition + 0.018;
  let left = 0;
  let right = beats.length;
  while (left < right) {
    const mid = (left + right) >>> 1;
    if (beats[mid] <= earliest) left = mid + 1;
    else right = mid;
  }
  let beatIndex = left - 1;
  let start;
  let period;
  if (beatIndex >= 0 && left < beats.length) {
    start = beats[beatIndex];
    period = beats[left] - start;
  } else {
    const anchor = beatIndex < 0 ? 0 : Math.max(0, beats.length - 1);
    const anchorTime = beats[anchor] || 0;
    period = beatPeriod;
    const offset = Math.floor((earliest - anchorTime) / period);
    beatIndex = anchor + offset;
    start = anchorTime + offset * period;
  }
  // Prefer a half beat for a deliberate action if it is already close.
  const halfBeat = Math.ceil((earliest - start) * 2 / period) / 2;
  const subdivision = !continuousGestures.has(kind) && start + halfBeat * period - inputPosition <= 0.145 ? 2 : 4;
  const fraction = Math.ceil((earliest - start) * subdivision / period) / subdivision;
  const position = start + period * fraction;
  return {
    kind, position, inputPosition, delay: position - inputPosition,
    beatIndex: fraction === 1 ? beatIndex + 1 : beatIndex,
    subdivision, fraction: fraction === 1 ? 0 : fraction
  };
}

export function createMusic({ onChange = () => {}, onBeat = () => {} } = {}) {
  const media = new Audio();
  media.loop = true;
  media.preload = 'none';
  const preferences = loadPreferences();
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  let context, master, trackLevel, source;
  let wanted = false, buffering = false, playing = false;
  let generation = 0, cueCount = 0, lastCue = null, error = '';
  let startup = null, reloadOnRetry = false;
  let lastContinuous = -Infinity;
  const voices = new Set();

  function getState() {
    return {
      playing, pending: buffering, muted: preferences.muted, volume: preferences.volume,
      position: media.currentTime, duration: Number.isFinite(media.duration) ? media.duration : beatMap.duration,
      bpm: beatMap.bpm, cueCount, lastCue: lastCue && { ...lastCue }, error,
      feedbackMode: AudioEngine ? 'audio-visual' : 'visual'
    };
  }
  const notify = () => onChange(getState());

  function savePreferences() {
    try { localStorage.setItem(preferenceKey, JSON.stringify(preferences)); } catch {}
  }
  function applyLevel() {
    if (master) {
      master.gain.setTargetAtTime(preferences.muted ? 0 : preferences.volume, context.currentTime, 0.012);
    } else {
      media.volume = preferences.volume;
      media.muted = preferences.muted;
    }
  }

  function cancelVoice(voice) {
    clearTimeout(voice.visualTimer);
    if (voice.osc) {
      voice.osc.onended = null;
      try { voice.osc.stop(); } catch {}
      voice.osc.disconnect();
      voice.envelope.disconnect();
    }
    voices.delete(voice);
  }
  function cancelCues() {
    for (const voice of voices) cancelVoice(voice);
    lastContinuous = -Infinity;
  }
  function finishStartup() {
    if (!startup) return;
    clearTimeout(startup.timer);
    startup.release();
    startup = null;
  }
  function pause() {
    generation++;
    finishStartup();
    wanted = false;
    playing = false;
    buffering = false;
    media.pause();
    cancelCues();
    notify();
  }

  function prepareAudio() {
    if (!media.src) media.src = trackUrl;
    if (!context && AudioEngine) {
      context = new AudioEngine({ latencyHint: 'interactive' });
      master = context.createGain();
      master.gain.value = preferences.muted ? 0 : preferences.volume;
      master.connect(context.destination);
      trackLevel = context.createGain();
      trackLevel.gain.value = 0.86;
      source = context.createMediaElementSource(media);
      source.connect(trackLevel).connect(master);
      // A single master gain also gives iOS a working volume slider.
      media.volume = 1;
      media.muted = false;
      context.onstatechange = () => {
        if (playing && !buffering && context.state !== 'running') pause();
      };
    }
    applyLevel();
  }

  async function togglePlay({silentFail = false} = {}) {
    if (wanted) { pause(); return; }
    const attempt = ++generation;
    wanted = true;
    buffering = true;
    error = '';
    // Some media backends neither reject play() nor dispatch an error when
    // decoding is unavailable. Release both our caller and the transport UI.
    const cancelled = new Promise(release => {
      const timer = setTimeout(() => {
        if (attempt !== generation) return;
        if (!silentFail) error = '音乐加载超时，轻点播放可重试。';
        reloadOnRetry = true;
        pause();
      }, silentFail ? 5000 : 12000);
      startup = { timer, release };
    });
    notify();
    try {
      prepareAudio();
      if (media.error || reloadOnRetry) media.load();
      reloadOnRetry = false;
      // Both calls run in the button gesture, before awaiting either permission.
      const ready = context && context.state !== 'running' ? context.resume() : undefined;
      await Promise.race([Promise.all([ready, media.play()]), cancelled]);
      if (attempt !== generation || !wanted) return;
      finishStartup();
      if (media.paused) {
        if (!silentFail) error = '音乐未能播放，轻点播放可重试。';
        pause();
        return;
      }
      playing = true;
      buffering = false;
      notify();
    } catch {
      if (attempt !== generation) return;
      if (!silentFail) error = '音乐未能播放，轻点播放可重试。';
      pause();
    }
  }

  // Attempt unmuted playback on page open. Browsers that block autoplay fail
  // silently, then the first real gesture retries inside the user-activation
  // window while preserving the saved mute and volume preferences.
  function ensureStarted({fromGesture = false} = {}) {
    if (playing || preferences.muted || preferences.volume === 0) return;
    // A blocked autoplay promise can remain pending in some browsers. Cancel
    // that silent attempt as soon as a real user gesture arrives, then retry
    // inside the activation window so the BGM and beat cues can start.
    if (wanted) {
      if (!fromGesture) return;
      generation++;
      finishStartup();
      wanted = false;
      buffering = false;
      media.pause();
      cancelCues();
    }
    togglePlay({silentFail:!fromGesture});
  }
  if (!preferences.muted && preferences.volume > 0) setTimeout(ensureStarted, 0);

  function setVolume(value) {
    const level = Number(value);
    if (!Number.isFinite(level)) return;
    preferences.volume = Math.min(1, Math.max(0, level));
    if (preferences.volume > 0) preferences.muted = false;
    if (!preferences.volume) cancelCues();
    applyLevel();
    savePreferences();
    notify();
  }
  function toggleMute() {
    if (preferences.volume === 0) {
      preferences.volume = 0.44;
      preferences.muted = false;
    } else preferences.muted = !preferences.muted;
    if (preferences.muted) cancelCues();
    applyLevel();
    savePreferences();
    notify();
  }

  function cue(kind = 'page') {
    if (!playing || !wanted || buffering || media.paused || media.seeking || document.hidden ||
        preferences.muted || preferences.volume === 0 || (context && context.state !== 'running')) return;
    const continuous = continuousGestures.has(kind);
    const now = context?.currentTime ?? performance.now() / 1000;
    if (continuous && now - lastContinuous < 0.19) return;
    const slot = nextSlot(media.currentTime, kind);
    // The next iteration of a looping media element begins at its own first beat.
    if (slot.position >= media.duration) return;
    const priority = kind === 'tear' ? 3 : continuous ? 1 : 2;
    for (const voice of voices) {
      if (Math.abs(voice.slot.position - slot.position) > 0.010) continue;
      if (voice.priority >= priority || voice.when <= now) return;
      cancelVoice(voice);
    }
    if (continuous) lastContinuous = now;
    const playbackGeneration = generation;
    const when = now + slot.delay / media.playbackRate;
    const voice = { slot, priority, when, osc: null, envelope: null, visualTimer: 0 };
    voices.add(voice);
    function showBeat() {
      if (playbackGeneration !== generation || !wanted || buffering || preferences.muted ||
          preferences.volume === 0 || document.hidden) {
        if (!context) voices.delete(voice);
        return;
      }
      if (!context) {
        // Native-media clocks can advance in larger steps. Confirm the song has
        // actually reached the scheduled slot before showing its visual accent.
        const remaining = (slot.position - media.currentTime) / media.playbackRate;
        if (remaining > 0.012) {
          voice.visualTimer = setTimeout(showBeat, Math.min(60, remaining * 1000));
          return;
        }
        voices.delete(voice);
      }
      lastCue = slot;
      cueCount++;
      onBeat({ ...slot });
    }
    voice.visualTimer = setTimeout(showBeat, Math.max(0, (when - now) * 1000));
    if (!context) return;
    const [attackHz, endHz, length, level] = sounds[kind] || sounds.page;
    const osc = voice.osc = context.createOscillator();
    const envelope = voice.envelope = context.createGain();
    osc.type = kind === 'tear' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(attackHz, when);
    osc.frequency.exponentialRampToValueAtTime(endHz, when + length);
    envelope.gain.setValueAtTime(0, when);
    envelope.gain.linearRampToValueAtTime(level, when + 0.005);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + length);
    osc.connect(envelope).connect(master);
    osc.onended = () => {
      voices.delete(voice);
      osc.disconnect();
      envelope.disconnect();
    };
    osc.start(when);
    osc.stop(when + length + 0.010);
  }

  media.addEventListener('playing', () => {
    if (!wanted) {
      if (!media.paused) media.pause();
      return;
    }
    if (startup) return;
    playing = true;
    buffering = false;
    notify();
  });
  media.addEventListener('waiting', () => {
    if (!wanted) return;
    buffering = true;
    cancelCues();
    notify();
  });
  media.addEventListener('pause', () => { if (wanted && media.paused) pause(); });
  media.addEventListener('seeking', cancelCues);
  media.addEventListener('error', () => {
    if (!wanted) return;
    error = '音乐未能加载，轻点播放可重试。';
    pause();
  });
  function onHidden() { if (document.hidden && wanted) pause(); }
  function onPageHide() { if (wanted) pause(); }
  document.addEventListener('visibilitychange', onHidden);
  window.addEventListener('pagehide', onPageHide);

  function dispose() {
    pause();
    document.removeEventListener('visibilitychange', onHidden);
    window.removeEventListener('pagehide', onPageHide);
    if (context) {
      context.onstatechange = null;
      context.close().catch(() => {});
    }
    media.removeAttribute('src');
    media.load();
  }
  return { togglePlay, ensureStarted, toggleMute, setVolume, cue, getState, dispose };
}
