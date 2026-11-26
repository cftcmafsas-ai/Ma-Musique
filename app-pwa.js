'use strict';
(() => {
  const installButton = document.getElementById('install-app');
  const audio = document.getElementById('audio');
  const now = document.getElementById('now');
  let installPrompt = null;

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    if (installButton) installButton.hidden = false;
  });

  if (installButton) {
    installButton.addEventListener('click', async () => {
      if (installPrompt) {
        installPrompt.prompt();
        await installPrompt.userChoice;
        installPrompt = null;
        installButton.hidden = true;
        return;
      }
      const isAppleMobile = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      if (isAppleMobile) {
        alert('Pour installer Mon Espace Musique : ouvrez cette page dans Safari, touchez Partager, puis « Sur l’écran d’accueil ».');
      } else if (window.matchMedia('(display-mode: standalone)').matches) {
        alert('Mon Espace Musique est déjà installé sur cet appareil.');
      } else {
        alert('Si votre navigateur propose « Installer l’application » ou « Ajouter à l’écran d’accueil », utilisez cette option dans son menu.');
      }
    });
  }

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/service-worker.js').catch(error => {
        console.warn('Enregistrement du service worker impossible :', error);
      });
    });
  }

  function updateMediaMetadata() {
    if (!('mediaSession' in navigator) || !now) return;
    const title = (now.textContent || 'Mon Espace Musique').trim();
    if (!title || title === 'Aucun morceau sélectionné') return;
    if ('MediaMetadata' in window) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title,
        artist: 'Mon Espace Musique',
        album: 'Votre bibliothèque musicale'
      });
    }
  }

  if ('mediaSession' in navigator && audio) {
    const actions = {
      play: () => audio.play().catch(() => {}),
      pause: () => audio.pause(),
      previoustrack: () => document.getElementById('prev')?.click(),
      nexttrack: () => document.getElementById('next')?.click(),
      seekbackward: details => { audio.currentTime = Math.max(0, audio.currentTime - (details.seekOffset || 10)); },
      seekforward: details => { audio.currentTime = Math.min(audio.duration || Infinity, audio.currentTime + (details.seekOffset || 10)); },
      seekto: details => { if (Number.isFinite(details.seekTime)) audio.currentTime = details.seekTime; }
    };
    Object.entries(actions).forEach(([action, handler]) => {
      try { navigator.mediaSession.setActionHandler(action, handler); } catch (_) {}
    });
    audio.addEventListener('play', () => {
      navigator.mediaSession.playbackState = 'playing';
      updateMediaMetadata();
    });
    audio.addEventListener('pause', () => { navigator.mediaSession.playbackState = 'paused'; });
    audio.addEventListener('ended', () => { navigator.mediaSession.playbackState = 'none'; });
    audio.addEventListener('loadedmetadata', updateMediaMetadata);
    if (now && 'MutationObserver' in window) {
      new MutationObserver(updateMediaMetadata).observe(now, {childList:true,subtree:true,characterData:true});
    }
  }
})();