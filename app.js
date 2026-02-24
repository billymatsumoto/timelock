(() => {
  const storageKey = "lockline_vault_lock_v1";
  const sequenceMs = 2400;

  const form = document.getElementById("lock-form");
  if (!form) return;

  const setupEl = document.getElementById("vault-setup");
  const liveEl = document.getElementById("vault-live");
  const releaseEl = document.getElementById("vault-release");

  const timerEl = document.getElementById("timer");
  const liveDeviceEl = document.getElementById("live-device");
  const liveDurationEl = document.getElementById("live-duration");
  const liveIdEl = document.getElementById("live-id");
  const liveReleaseEl = document.getElementById("live-release");

  const durationEl = document.getElementById("duration");
  const deviceNameEl = document.getElementById("device-name");
  const releaseButton = document.getElementById("release-button");

  const lockAnimationEl = document.getElementById("lock-animation");
  const animStatusEl = document.getElementById("anim-status");
  const replayButton = document.getElementById("replay-animation");

  let intervalId = null;
  let statusTimeoutId = null;

  function readLock() {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed?.endAt || !parsed?.startAt || !parsed?.hours) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function writeLock(lock) {
    localStorage.setItem(storageKey, JSON.stringify(lock));
  }

  function clearLock() {
    localStorage.removeItem(storageKey);
  }

  function formatDuration(hours) {
    if (hours < 24) return `${hours} hours`;
    if (hours % 24 === 0) {
      const days = hours / 24;
      return `${days} day${days > 1 ? "s" : ""}`;
    }
    return `${hours} hours`;
  }

  function formatRemaining(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    const pad = (n) => String(n).padStart(2, "0");
    return `${pad(days)}:${pad(hours)}:${pad(mins)}:${pad(secs)}`;
  }

  function setMode(mode) {
    setupEl.classList.toggle("hidden", mode !== "setup");
    liveEl.classList.toggle("hidden", mode !== "live");
    releaseEl.classList.toggle("hidden", mode !== "release");
  }

  function setAnimationState(state) {
    if (!lockAnimationEl) return;

    lockAnimationEl.classList.remove("state-ready", "state-sealing", "state-sealed", "state-release");
    lockAnimationEl.classList.add(`state-${state}`);

    if (!animStatusEl) return;
    if (state === "ready") animStatusEl.textContent = "READY";
    if (state === "sealing") animStatusEl.textContent = "SEALING";
    if (state === "sealed") animStatusEl.textContent = "SEALED";
    if (state === "release") animStatusEl.textContent = "RELEASE";
  }

  function playSealSequence(finalState = "sealed") {
    if (!lockAnimationEl) return;
    if (statusTimeoutId) {
      window.clearTimeout(statusTimeoutId);
      statusTimeoutId = null;
    }

    lockAnimationEl.classList.remove("play-seal");
    void lockAnimationEl.offsetWidth;
    lockAnimationEl.classList.add("play-seal");

    setAnimationState("sealing");
    statusTimeoutId = window.setTimeout(() => {
      setAnimationState(finalState);
      statusTimeoutId = null;
    }, sequenceMs);
  }

  function syncLiveData(lock) {
    liveDeviceEl.textContent = lock.device;
    liveDurationEl.textContent = formatDuration(lock.hours);
    liveIdEl.textContent = lock.id;
    liveReleaseEl.textContent = new Date(lock.endAt).toLocaleString();
  }

  function runCountdown(lock, options = {}) {
    const { keepCurrentAnimation = false } = options;
    syncLiveData(lock);
    setMode("live");
    if (!keepCurrentAnimation) {
      setAnimationState("sealed");
    }

    const tick = () => {
      const now = Date.now();
      const remaining = lock.endAt - now;
      if (remaining <= 0) {
        timerEl.textContent = "00:00:00:00";
        setMode("release");
        setAnimationState("release");
        if (intervalId) window.clearInterval(intervalId);
        return;
      }
      timerEl.textContent = formatRemaining(remaining);
    };

    tick();
    if (intervalId) window.clearInterval(intervalId);
    intervalId = window.setInterval(tick, 1000);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const hours = Number(durationEl.value);
    const device = deviceNameEl.value.trim();
    if (!hours || !device) return;

    const startAt = Date.now();
    const endAt = startAt + hours * 60 * 60 * 1000;
    const id = `LL-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    const lock = { id, device, hours, startAt, endAt };
    writeLock(lock);
    playSealSequence("sealed");
    runCountdown(lock, { keepCurrentAnimation: true });
  });

  releaseButton.addEventListener("click", () => {
    clearLock();
    form.reset();
    setMode("setup");
    setAnimationState("ready");
  });

  replayButton?.addEventListener("click", () => {
    const setupVisible = !setupEl.classList.contains("hidden");
    const releaseVisible = !releaseEl.classList.contains("hidden");
    const finalState = setupVisible ? "ready" : releaseVisible ? "release" : "sealed";
    playSealSequence(finalState);
  });

  const existingLock = readLock();
  if (!existingLock) {
    setMode("setup");
    setAnimationState("ready");
    return;
  }

  if (Date.now() >= existingLock.endAt) {
    setMode("release");
    setAnimationState("release");
  } else {
    runCountdown(existingLock);
  }
})();
