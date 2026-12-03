// Keep the last decoded frame while a requested range is still downloading.
// Seeking into unloaded ranges repeatedly aborts useful progressive downloads.
const waits = new WeakMap();
const lastSeek = new WeakMap();
const frameTimers = new WeakMap();

// Paused <video preload="auto"> commonly stops after ~4 seconds of media.
// Prepare the small mobile file independently so later scrub targets are local.
// Native progressive playback remains available until the complete file arrives.
export function prepareMobileVideo(video) {
  if (!video || !matchMedia('(max-width: 700px)').matches) return () => {};
  const source = [...video.querySelectorAll('source')].find(item =>
    !item.media || matchMedia(item.media).matches);
  const src = video.currentSrc || source?.src;
  if (!src) return () => {};
  const controller = new AbortController();
  let objectUrl;
  fetch(src, { cache: 'force-cache', signal: controller.signal })
    .then(async response => {
      if (!response.ok || !response.headers.get('content-type')?.includes('video/mp4')) return;
      const blob = await response.blob();
      if (controller.signal.aborted || !video.isConnected || video.error) return;
      objectUrl = URL.createObjectURL(blob);
      video.src = objectUrl;
      video.dataset.mobilePrepared = 'true';
      video.load(); // Existing loadedmetadata handler restores the current scroll target.
    }).catch(() => {}); // Keep the native source if preparation is interrupted.
  return () => {
    controller.abort();
    clearWait(video);
    const timer = frameTimers.get(video);
    if (timer) clearTimeout(timer);
    frameTimers.delete(video);
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  };
}
function clearWait(video) {
  const wait = waits.get(video);
  if (wait) clearTimeout(wait.timer);
  waits.delete(video);
}

export function hasHeroFrame(video, target) {
  // The source contains 30 frames/second. A 60Hz scroll loop must not ask the
  // decoder for two different frames during every source-frame interval.
  const remaining = 1000 / 30 - (performance.now() - (lastSeek.get(video) ?? -Infinity));
  if (remaining > 0) {
    if (!frameTimers.has(video)) frameTimers.set(video, setTimeout(() => {
      frameTimers.delete(video);
      if (video.isConnected) video.dispatchEvent(new Event('vm-buffer-retry'));
    }, Math.ceil(remaining)));
    return false;
  }
  const ready = () => { lastSeek.set(video, performance.now()); return true; };
  for (let i = 0; i < video.buffered.length; i++) {
    if (target >= video.buffered.start(i) && target <= video.buffered.end(i) - 0.012) {
      delete video.dataset.bufferWaiting;
      clearWait(video);
      return ready();
    }
  }
  video.dataset.bufferWaiting = String(target);
  // Browsers may suspend preload after a few seconds of paused video. In that
  // state, let one seek request the latest target instead of waiting forever.
  if (video.networkState === HTMLMediaElement.NETWORK_IDLE) {
    clearWait(video);
    delete video.dataset.bufferWaiting;
    return ready();
  }
  // A suspended browser can still report NETWORK_LOADING. Bound the wait so
  // an unbuffered target always gets a native range request, even after input
  // stops. Coalesce intermediate scroll targets for at most 120ms.
  const wait = waits.get(video);
  if (wait && performance.now() - wait.started >= 120) {
    clearWait(video);
    delete video.dataset.bufferWaiting;
    return ready();
  }
  if (!wait) waits.set(video, {
    started: performance.now(),
    timer: setTimeout(() => {
      if (video.isConnected) video.dispatchEvent(new Event('vm-buffer-retry'));
      else clearWait(video);
    }, 130)
  });
  return false;
}
