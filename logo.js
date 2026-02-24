(() => {
  const videos = document.querySelectorAll('.brand-logo-video');
  if (!videos.length) return;

  videos.forEach((video) => {
    const brand = video.closest('.brand-video-mark');
    if (!brand) return;

    const applyRatio = () => {
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      if (!vw || !vh) return;
      brand.style.setProperty('--logo-ratio', `${vw} / ${vh}`);
    };

    if (video.readyState >= 1) {
      applyRatio();
    } else {
      video.addEventListener('loadedmetadata', applyRatio, { once: true });
    }
  });
})();
