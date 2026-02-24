(() => {
  const storefrontImage = document.getElementById("storefront-image");
  const switchButtons = Array.from(document.querySelectorAll(".switch-btn"));

  if (!storefrontImage || switchButtons.length === 0) return;

  switchButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextImage = button.dataset.image;
      const nextLabel = button.dataset.label;
      if (!nextImage) return;

      storefrontImage.classList.add("is-fading");
      window.setTimeout(() => {
        storefrontImage.src = nextImage;
        if (nextLabel) storefrontImage.alt = nextLabel;
      }, 120);
      window.setTimeout(() => storefrontImage.classList.remove("is-fading"), 280);

      switchButtons.forEach((entry) => {
        entry.classList.toggle("is-active", entry === button);
      });
    });
  });
})();
