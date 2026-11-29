import {t,registerLocaleRefresh} from './i18n.js';

export function mountMusicControls(engine) {
  const controls = document.getElementById('music-controls');
  const play = document.getElementById('music-play');
  const playText = play.querySelector('.music-play-text');
  const settings = document.getElementById('music-settings');
  const panel = document.getElementById('music-panel');
  const mute = document.getElementById('music-mute');
  const volume = document.getElementById('music-volume');
  const value = document.getElementById('music-volume-value');
  const error = document.getElementById('music-error');
  const bars = [...play.querySelectorAll('.music-meter i')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function showSettings(open) {
    panel.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
  }

  function render(state) {
    const active = state.playing || state.pending;
    controls.dataset.playing = String(active);
    playText.textContent = active ? t('pause') : t('play');
    play.title = active ? t('pauseMusic') : t('playMusic');
    play.setAttribute('aria-label', play.title);

    const percent = Math.round(state.volume * 100);
    volume.value = String(percent);
    volume.setAttribute('aria-valuetext', percent + '%');
    value.textContent = percent + '%';
    const silent = state.muted || state.volume === 0;
    mute.dataset.silent = String(silent);
    mute.setAttribute('aria-pressed', String(silent));
    mute.title = silent ? t('unmute') : t('mute');
    mute.setAttribute('aria-label', mute.title);

    if (state.error && error.textContent !== state.error) showSettings(true);
    error.hidden = !state.error;
    error.textContent = state.error || '';
  }

  function pulse() {
    if (document.hidden || reducedMotion.matches || controls.dataset.playing !== 'true') return;
    for (const [index, bar] of bars.entries()) {
      bar.getAnimations().forEach(animation => animation.cancel());
      bar.animate(
        [{ transform: 'scaleY(1.45)', opacity: 1 }, { transform: 'scaleY(1)', opacity: .85 }],
        { duration: 170 + index * 28, easing: 'ease-out' }
      );
    }
  }

  play.addEventListener('click', () => engine.togglePlay());
  mute.addEventListener('click', () => engine.toggleMute());
  volume.addEventListener('input', () => engine.setVolume(volume.valueAsNumber / 100));
  settings.addEventListener('click', () => showSettings(panel.hidden));
  function closeIfOutside(event) {
    if (!panel.hidden && !controls.contains(event.target)) showSettings(false);
  }
  document.addEventListener('pointerdown', closeIfOutside, true);
  document.addEventListener('focusin', closeIfOutside);
  controls.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      event.stopPropagation();
      showSettings(false);
      settings.focus();
    }
  });
  render(engine.getState());
  registerLocaleRefresh(() => render(engine.getState()));
  return { render, pulse };
}
