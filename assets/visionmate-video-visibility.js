// A paused scrub video can lose its composited frame after tab suspension or
// viewport changes. Re-present the same position without advancing the story.
export function keepHeroVisible(video) {
  if (!video) return () => {};
  let timer, retryTimer, disposed = false, retries = 0;
  const recover = () => {
    if (disposed || !video.isConnected || document.visibilityState === 'hidden' || retries >= 2) return;
    if (video.readyState >= 2 && !video.error) return;
    clearTimeout(retryTimer);
    retryTimer = setTimeout(() => {
      if (disposed || !video.isConnected || (video.readyState >= 2 && !video.error)) return;
      retries++;
      video.dataset.recoveryAttempts = String(retries);
      // A failed Blob cannot be fetched again; fall back to the native sources.
      if (video.getAttribute('src')?.startsWith('blob:')) video.removeAttribute('src');
      video.load();
    }, retries ? 1800 : 500);
  };
  const restore = () => {
    clearTimeout(timer);
    if (document.visibilityState === 'hidden') return;
    timer = setTimeout(() => {
      if (!video.isConnected) return;
      if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) { recover(); return; }
      if (video.seeking || video.readyState < 2) return;
      const target = Number(video.closest('.scroll-film')?.dataset.videoTime);
      const time = Number.isFinite(target) ? target : video.currentTime;
      // Explicit seeking also requests the decoder to present an unchanged frame.
      // Setting the identical time can be ignored by the compositor. Request
      // the same source frame at a distinct subframe position instead.
      const repaintTime = Math.abs(video.currentTime - time) < 0.001 ? time + 1 / 120 : time;
      video.currentTime = Math.max(0, Math.min(repaintTime, video.duration - 1 / 30));
    }, 100);
  };
  document.addEventListener('visibilitychange', restore);
  window.addEventListener('pageshow', restore);
  window.addEventListener('resize', restore, { passive: true });
  const present = () => { clearTimeout(retryTimer); restore(); };
  video.addEventListener('loadeddata', present);
  // <source> load errors do not bubble to the <video> error handler.
  video.addEventListener('error', recover, true);
  const online = () => { retries = 0; restore(); };
  window.addEventListener('online', online);
  restore();
  return () => {
    disposed = true;
    clearTimeout(timer);
    clearTimeout(retryTimer);
    document.removeEventListener('visibilitychange', restore);
    window.removeEventListener('pageshow', restore);
    window.removeEventListener('resize', restore);
    window.removeEventListener('online', online);
    video.removeEventListener('loadeddata', present);
    video.removeEventListener('error', recover, true);
  };
}
